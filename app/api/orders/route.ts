import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { calculateOrderTotals, generateOrderNumber, isUkPostcode } from "@/lib/utils";
import { z } from "zod";

const checkoutSchema = z.object({
  idempotencyKey: z.string().uuid("Invalid idempotency key").optional(),
  shippingName: z.string().min(2, "Name is required"),
  shippingEmail: z.string().email("A valid email is required"),
  shippingAddress: z.string().min(5, "Address is required"),
  shippingCity: z.string().min(1, "City is required"),
  // County is optional in UK addresses.
  shippingState: z.string().trim().optional().default(""),
  shippingZip: z.string().trim().min(3, "Postcode is required"),
  shippingCountry: z.string().trim().min(2, "Country is required"),
}).refine(
  (d) => !/^(uk|united kingdom|great britain|gb)$/i.test(d.shippingCountry) || isUkPostcode(d.shippingZip),
  { message: "Enter a valid UK postcode, for example SW1A 1AA", path: ["shippingZip"] }
);

/**
 * GET /api/orders
 * Returns the current user's order history.
 */
export async function GET(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: orders });
  } catch (error) {
    console.error("[ORDERS_GET]", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/orders
 *
 * Creates an order from the current cart (this is a demo checkout — no real
 * payment processor is integrated; the order is created directly as PENDING).
 * Runs in a transaction: re-validates stock, decrements it, snapshots each
 * line item's name/price/image, and clears the cart — all or nothing.
 */
export async function POST(request: NextRequest) {
  let idempotencyKey: string | undefined;

  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const result = checkoutSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { idempotencyKey: key, ...shippingDetails } = result.data;
    idempotencyKey = key;

    // Fast path: a retry of an already-completed checkout (double-click,
    // client timeout-then-resubmit) — return the original order instead of
    // creating a second one. This alone doesn't close the race between two
    // truly simultaneous submissions (see the unique-constraint catch
    // below for that), but it avoids an unnecessary transaction for the
    // common sequential-retry case.
    if (idempotencyKey) {
      const existingOrder = await prisma.order.findUnique({
        where: { idempotencyKey },
        include: { items: true },
      });
      if (existingOrder) {
        return NextResponse.json({ success: true, data: existingOrder }, { status: 200 });
      }
    }

    interface CartItemWithProduct {
      productId: string;
      quantity: number;
      product: {
        id: string;
        name: string;
        price: Prisma.Decimal | number | string;
        stock: number;
        isActive: boolean;
        images: string[];
      };
    }

    const order = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const cartItems = (await tx.cartItem.findMany({
        where: { userId: session.user.id },
        include: { product: true },
      })) as unknown as CartItemWithProduct[];

      if (cartItems.length === 0) {
        throw new Error("EMPTY_CART");
      }

      // Decrement stock with the availability check built into the same
      // atomic UPDATE, instead of "read stock, compare in app code, then
      // write" — that pattern has a race: two concurrent checkouts can both
      // read stock=1, both pass the check, and both decrement, leaving
      // stock at -1. Postgres serializes concurrent UPDATEs to the same row
      // (the second waits for the first to commit), so folding the `stock
      // >= quantity` condition into the UPDATE's WHERE clause makes the
      // check-and-decrement a single atomic step: at most one of two
      // racing requests can match the row and succeed. `updateMany`'s
      // returned `count` tells us whether ours was the one that matched —
      // 0 means someone else's decrement (or the original read) already
      // left the row without enough stock, so we treat it as sold out.
      for (const item of cartItems) {
        const result = await tx.product.updateMany({
          where: {
            id: item.productId,
            isActive: true,
            stock: { gte: item.quantity },
          },
          data: { stock: { decrement: item.quantity } },
        });

        if (result.count === 0) {
          throw new Error(`OUT_OF_STOCK:${item.product.name}`);
        }
      }

      const subtotal = cartItems.reduce(
        (sum: number, item: CartItemWithProduct) => sum + Number(item.product.price) * item.quantity,
        0
      );
      const totals = calculateOrderTotals(subtotal);

      const newOrder = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          idempotencyKey,
          userId: session.user.id,
          subtotal: totals.subtotal,
          shipping: totals.shipping,
          tax: totals.tax,
          total: totals.total,
          ...shippingDetails,
          items: {
            create: cartItems.map((item: CartItemWithProduct) => ({
              productId: item.productId,
              productName: item.product.name,
              productImage: item.product.images[0] ?? null,
              price: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
        include: { items: true },
      });

      await tx.cartItem.deleteMany({ where: { userId: session.user.id } });

      return newOrder;
    });

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "EMPTY_CART") {
      return NextResponse.json(
        { success: false, error: "Your cart is empty" },
        { status: 400 }
      );
    }
    if (error instanceof Error && error.message.startsWith("OUT_OF_STOCK:")) {
      const productName = error.message.split(":")[1];
      return NextResponse.json(
        { success: false, error: `${productName} no longer has enough stock` },
        { status: 400 }
      );
    }
    // Two truly simultaneous submissions of the same checkout attempt can
    // both pass the pre-check above and both reach this transaction — the
    // database's unique constraint on idempotencyKey is what actually
    // decides it, rejecting the loser with P2002. Rather than surfacing
    // that as an error, fetch and return the winner's order: from the
    // client's perspective, "the order that resulted from my checkout
    // attempt" is the correct response either way.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002" && idempotencyKey) {
      const winningOrder = await prisma.order.findUnique({
        where: { idempotencyKey },
        include: { items: true },
      });
      if (winningOrder) {
        return NextResponse.json({ success: true, data: winningOrder }, { status: 200 });
      }
    }
    console.error("[ORDERS_POST]", error);
    return NextResponse.json(
      { success: false, error: "Failed to create order" },
      { status: 500 }
    );
  }
}
