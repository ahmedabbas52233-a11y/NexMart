import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/db";
import { serialize, formatPrice, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_COST } from "@/lib/utils";
import { ProductCard } from "@/components/product/product-card";
import { ArrowRight, Truck, PackageCheck, Lock, Info } from "lucide-react";

export const dynamic = "force-dynamic";

type HomeProduct = {
  id: string;
  name: string;
  slug: string;
  price: number | string;
  comparePrice: number | string | null;
  stock: number;
  images: string[];
  rating: number;
  reviewCount: number;
  brand: string | null;
  category: { name: string; slug: string };
};

type HomeCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  _count: { products: number };
};

async function getHomeData() {
  const [categories, featured, onSale, productCount] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    }),
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      orderBy: { reviewCount: "desc" },
      take: 8,
      include: { category: true },
    }),
    prisma.product.findMany({
      where: { isActive: true, comparePrice: { not: null }, stock: { gt: 0 } },
      include: { category: true },
    }),
    prisma.product.count({ where: { isActive: true } }),
  ]);

  // Biggest percentage saving first.
  const saving = (p: { price: unknown; comparePrice: unknown }) =>
    1 - Number(p.price) / Number(p.comparePrice);
  const deals = [...onSale].sort((a, b) => saving(b) - saving(a)).slice(0, 6);

  return {
    categories: serialize(categories) as HomeCategory[],
    featured: serialize(featured) as HomeProduct[],
    deals: serialize(deals) as HomeProduct[],
    productCount,
  };
}

function percentOff(p: HomeProduct) {
  const was = Number(p.comparePrice);
  return was > 0 ? Math.round((1 - Number(p.price) / was) * 100) : 0;
}

export default async function HomePage() {
  const { categories, featured, deals, productCount } = await getHomeData();
  const mosaic = featured.slice(0, 3);

  return (
    <div className="bg-background">
      {/* Hero: the real catalogue, not a stock banner */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:py-16 lg:px-8">
          <div className="max-w-xl">
            <h1 className="font-display text-[2.6rem] font-bold leading-[1.05] tracking-tight text-primary-800 sm:text-6xl">
              Good everyday things, without the hunt.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-text-muted">
              {productCount} products across {categories.length} departments, from desk gear to
              trail kit. Real stock, real cart, real checkout.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-medium text-white transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Browse all products
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              {deals.length > 0 && (
                <a
                  href="#deals"
                  className="inline-flex h-12 items-center rounded-full border border-primary-200 px-6 font-medium text-primary-800 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  See what&apos;s on sale
                </a>
              )}
            </div>
          </div>

          {mosaic.length === 3 && (
            <div className="grid h-[400px] grid-cols-2 grid-rows-2 gap-3 sm:h-[480px]">
              {mosaic.map((p, i) => (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  className={`group relative overflow-hidden rounded-2xl bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${i === 0 ? "row-span-2" : ""}`}
                >
                  <Image
                    src={p.images[0]}
                    alt={p.name}
                    fill
                    priority={i < 2}
                    sizes="(max-width: 1024px) 50vw, 30vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-3 left-3 max-w-[85%] rounded-lg bg-white/95 px-3 py-2 shadow-sm">
                    <span className="block truncate text-xs text-text-muted">{p.name}</span>
                    <span className="font-display text-base font-semibold text-primary-800">
                      {formatPrice(p.price)}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Departments */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold tracking-tight text-primary-800 sm:text-3xl">
            Shop by department
          </h2>
          <Link href="/products" className="text-sm font-medium text-primary hover:underline">
            View everything
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.slug}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-primary-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              {c.image && (
                <Image
                  src={c.image}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 50vw, 20vw"
                  className="object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.04]"
                />
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-primary-900/85 via-primary-900/10 to-transparent" />
              <span className="absolute inset-x-4 bottom-4 text-white">
                <span className="block font-display text-lg font-semibold leading-tight">{c.name}</span>
                <span className="text-sm text-white/80">
                  {c._count.products} {c._count.products === 1 ? "product" : "products"}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* On sale */}
      {deals.length > 0 && (
        <section id="deals" className="scroll-mt-24 bg-marigold-50">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold tracking-tight text-primary-800 sm:text-3xl">
                On sale now
              </h2>
              <p className="mt-1 text-text-muted">The biggest markdowns in the catalogue, largest first.</p>
            </div>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
              {deals.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/product/${p.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white transition-shadow hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span className="relative block aspect-square bg-primary-50">
                      <Image
                        src={p.images[0]}
                        alt={p.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 16vw"
                        className="object-cover"
                      />
                      <span className="absolute left-2 top-2 rounded-full bg-clay px-2 py-0.5 text-xs font-semibold text-white">
                        {percentOff(p)}% off
                      </span>
                    </span>
                    <span className="flex flex-1 flex-col p-3">
                      <span className="line-clamp-2 text-sm text-text-primary">{p.name}</span>
                      <span className="mt-auto pt-2">
                        <span className="font-display text-lg font-semibold text-primary-800">
                          {formatPrice(p.price)}
                        </span>{" "}
                        <s className="text-sm text-text-secondary">{formatPrice(p.comparePrice)}</s>
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Most reviewed of the featured picks */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-primary-800 sm:text-3xl">
                Customer favourites
              </h2>
              <p className="mt-1 text-text-muted">Featured products, most reviewed first.</p>
            </div>
            <Link href="/products?sortBy=rating" className="hidden text-sm font-medium text-primary hover:underline sm:inline">
              Top rated
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard
                key={p.id}
                product={{ ...p, price: Number(p.price), comparePrice: p.comparePrice == null ? null : Number(p.comparePrice) }}
              />
            ))}
          </div>
        </section>
      )}

      {/* What is actually true about this store */}
      <section className="border-t border-border-light bg-white">
        <ul className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <li className="flex gap-3">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
            <p className="text-sm text-text-muted">
              <strong className="block text-text-primary">Free shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)}</strong>
              Otherwise a flat {formatPrice(STANDARD_SHIPPING_COST)}, worked out at checkout.
            </p>
          </li>
          <li className="flex gap-3">
            <PackageCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
            <p className="text-sm text-text-muted">
              <strong className="block text-text-primary">Live stock</strong>
              Placing an order reduces stock, and two buyers can&apos;t take the last item.
            </p>
          </li>
          <li className="flex gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
            <p className="text-sm text-text-muted">
              <strong className="block text-text-primary">Secure accounts</strong>
              Hashed passwords, rate-limited sign-in and protected admin routes.
            </p>
          </li>
          <li className="flex gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
            <p className="text-sm text-text-muted">
              <strong className="block text-text-primary">A portfolio demo</strong>
              No real payments are taken and nothing ships.{" "}
              <Link href="/faq" className="text-primary underline-offset-2 hover:underline">
                Read the FAQ
              </Link>
            </p>
          </li>
        </ul>
      </section>
    </div>
  );
}
