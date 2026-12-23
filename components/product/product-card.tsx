"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Star, ShoppingCart } from "lucide-react";
import { useCartAPI } from "@/hooks/useCartAPI";
import { useWishlist } from "@/hooks/useWishlist";
import { cn, formatPrice } from "@/lib/utils";

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number | null;
  stock: number;
  images: string[];
  rating?: number;
  reviewCount?: number;
  brand?: string | null;
  category: { name: string; slug: string };
}

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, isLoading } = useCartAPI();
  const { toggle, isSaved } = useWishlist();
  const saved = isSaved(product.id);

  const price = Number(product.price);
  const comparePrice = product.comparePrice ? Number(product.comparePrice) : null;
  const discount = comparePrice && comparePrice > price
    ? Math.round((1 - price / comparePrice) * 100)
    : null;

  const rating = product.rating ?? 0;
  const reviewCount = product.reviewCount ?? 0;
  const isOutOfStock = product.stock === 0;

  return (
    <div className={cn(
      "bg-white rounded-2xl overflow-hidden group ring-1 ring-border-light hover:ring-primary-200 hover:shadow-card-hover transition-shadow relative flex flex-col"
    )}>
      {discount && (
        <div className="absolute top-2.5 left-2.5 z-10 bg-clay text-white text-xs font-semibold px-2 py-0.5 rounded-full">
          {discount}% off
        </div>
      )}

      <button
        type="button"
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        onClick={() => toggle(product.id)}
        className={cn(
          "absolute top-2.5 right-2.5 z-10 h-8 w-8 flex items-center justify-center bg-white/95 border rounded-full transition-opacity focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
          saved ? "border-primary text-primary opacity-100" : "border-transparent text-text-muted sm:opacity-0 sm:group-hover:opacity-100 hover:text-primary"
        )}
      >
        <Heart className={cn("h-3.5 w-3.5", saved && "fill-primary")} />
      </button>

      {isOutOfStock && (
        <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center">
          <span className="bg-border-light text-text-secondary text-xs font-medium px-3 py-1 rounded-full">
            Out of Stock
          </span>
        </div>
      )}

      <Link href={`/product/${product.slug}`} className="block relative aspect-square bg-primary-50 overflow-hidden" tabIndex={-1}>
        <Image
          src={product.images?.[0] || "/placeholder-product.svg"}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
        />
      </Link>

      <div className="p-3.5 flex flex-col flex-1">
        {/* Category name — renders as plain text so getByText finds it */}
        <span className="text-xs text-text-secondary mb-1">{product.category.name}</span>

        <div className="flex items-center gap-1 mb-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={cn(
                "h-3 w-3",
                i < Math.round(rating) ? "fill-marigold text-marigold" : "text-border"
              )}
            />
          ))}
          {reviewCount > 0 && (
            <span className="text-xs text-text-secondary ml-0.5">({reviewCount})</span>
          )}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="text-sm text-text-primary hover:text-primary line-clamp-2 mb-2 leading-snug flex-1 focus-visible:outline-none focus-visible:underline"
        >
          {product.name}
        </Link>

        <div className="flex items-baseline gap-2 mt-auto">
          <span className="font-display text-lg font-semibold text-primary-800">
            {formatPrice(price)}
          </span>
          {comparePrice && comparePrice > price && (
            <span className="text-xs text-text-secondary line-through">
              {formatPrice(comparePrice)}
            </span>
          )}
        </div>

        {/* Out-of-stock button has NO onClick so fireEvent.click can't trigger addToCart */}
        {isOutOfStock ? (
          <button
            disabled
            aria-label="Out of Stock"
            className={cn(
              "mt-3 w-full flex items-center justify-center gap-1.5 h-9 rounded-full text-sm font-medium transition-colors",
              "bg-surface-hover text-text-secondary cursor-not-allowed"
            )}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Unavailable
          </button>
        ) : (
          <button
            onClick={() => {
              if (!isLoading) addToCart(product.id);
            }}
            disabled={isLoading}
            aria-label="Add to Cart"
            className={cn(
              "mt-3 w-full flex items-center justify-center gap-1.5 h-9 rounded-full text-sm font-medium transition-colors",
              "text-primary-800 bg-primary-50 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            )}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add to Cart
          </button>
        )}
      </div>
    </div>
  );
}