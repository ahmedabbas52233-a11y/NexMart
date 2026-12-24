import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number | string | null | undefined): string {
  if (price == null) return "£0.00";
  const num = typeof price === "string" ? parseFloat(price) : price;
  if (isNaN(num)) return "£0.00";
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
  }).format(num);
}

export function calculateDiscount(price: number, comparePrice: number | null): number | null {
  if (!comparePrice || comparePrice <= price) return null;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length).trim() + "...";
}

export function serialize<T>(data: T): any {
  return JSON.parse(JSON.stringify(data));
}

export const FREE_SHIPPING_THRESHOLD = 50;
export const STANDARD_SHIPPING_COST = 3.99;
/** UK standard rate. Prices and shipping already include it, as UK retail prices must. */
export const VAT_RATE = 0.2;

const toPence = (pounds: number) => Math.round(pounds * 100);

/**
 * Order totals for VAT-inclusive pricing. `tax` is the VAT already contained in
 * the total (shown as "Includes VAT"), not an amount added on top. Worked out in
 * whole pence so floating-point error never moves a penny.
 */
export function calculateOrderTotals(subtotal: number) {
  const subtotalP = toPence(subtotal);
  const shippingP =
    subtotalP === 0 || subtotalP >= toPence(FREE_SHIPPING_THRESHOLD) ? 0 : toPence(STANDARD_SHIPPING_COST);
  const totalP = subtotalP + shippingP;
  const ratePct = Math.round(VAT_RATE * 100); // 20, as an exact integer
  const vatP = Math.round((totalP * ratePct) / (100 + ratePct));
  return { subtotal: subtotalP / 100, shipping: shippingP / 100, tax: vatP / 100, total: totalP / 100 };
}

/** Loose UK postcode check, e.g. "SW1A 1AA", "M1 1AE", "B33 8TH". */
export function isUkPostcode(value: string) {
  return /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i.test(value.trim());
}

export function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `NM-${timestamp}-${random}`;
}