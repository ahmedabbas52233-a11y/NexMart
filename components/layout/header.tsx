"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  User,
  Heart,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useCartStore } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/utils";

interface NavCategory {
  name: string;
  slug: string;
}

interface HeaderProps {
  categories?: NavCategory[];
}

export function Header({ categories = [] }: HeaderProps) {
  const { data: session } = useSession();
  const { count: wishlistCount } = useWishlist();
  const totalItems = useCartStore((s) => s.totalItems());
  const toggleCart = useCartStore((s) => s.toggleCart);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const router = useRouter();

  const isAdmin = session?.user?.role === "ADMIN";

  const navCategories = categories.slice(0, 6);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const cat = selectedCategory !== "all" ? `&category=${encodeURIComponent(selectedCategory)}` : "";
    router.push(`/products?search=${encodeURIComponent(searchQuery)}${cat}`);
  };

  return (
    <header className="sticky top-0 z-50 w-full shadow-sm">
      {/* ── Top announcement bar ─────────────────────────────────────────── */}
      <div className="bg-primary-800 text-white text-xs py-1.5 px-4 flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Truck className="h-3.5 w-3.5" aria-hidden />
          Free shipping on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}
        </span>
        <div className="flex items-center gap-4">
          <Link href="/faq" className="hidden sm:inline text-white/75 hover:text-white">
            Portfolio demo: no real payments
          </Link>
          {session ? (
            <button onClick={() => signOut()} className="hover:text-primary-50">
              Sign out
            </button>
          ) : (
            <>
              <Link href="/auth/signup" className="hover:underline">
                Sign up
              </Link>
              <Link href="/auth/signin" className="hover:underline">
                Sign in
              </Link>
            </>
          )}
        </div>
      </div>

      {/* ── Main header ──────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-border-light px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="h-9 w-9 rounded-full flex items-center justify-center bg-primary">
              <ShoppingBag className="h-[18px] w-[18px] text-marigold" />
            </div>
            <span className="font-display text-[22px] font-bold tracking-tight text-primary-800 hidden sm:block">
              NexMart
            </span>
          </Link>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="flex-1 min-w-0 flex max-w-2xl">
            {/* Category dropdown */}
            <div className="relative hidden md:block">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Search category"
                className="h-10 pl-3 pr-8 border border-border border-r-0 rounded-l-md bg-white text-sm text-text-primary focus:outline-none focus:border-primary appearance-none cursor-pointer"
              >
                <option value="all">All category</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-secondary pointer-events-none" />
            </div>
            {/* Input */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="flex-1 min-w-0 h-10 px-3 sm:px-4 border border-border rounded-l-md bg-white text-sm focus:outline-none focus:border-primary md:rounded-none"
            />
            {/* Button */}
            <button
              type="submit"
              aria-label="Search"
              className="h-10 px-3 sm:px-5 rounded-r-md text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap bg-primary-gradient shrink-0"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-0 sm:gap-2 shrink-0">
            {/* Wishlist */}
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative flex flex-col items-center gap-0.5 px-1.5 sm:px-2 py-1 rounded-lg hover:bg-primary-50 transition-colors text-text-primary"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 right-0 h-4 min-w-4 px-1 flex items-center justify-center rounded-full bg-primary text-white text-[10px] font-bold">
                  {wishlistCount}
                </span>
              )}
              <span className="text-[10px] hidden sm:block">Wishlist</span>
            </Link>

            {/* Account */}
            {session ? (
              <Link
                href={isAdmin ? "/admin" : "/profile"}
                className="flex flex-col items-center gap-0.5 px-1.5 sm:px-2 py-1 rounded-lg hover:bg-primary-50 transition-colors text-text-primary"
              >
                {isAdmin ? (
                  <LayoutDashboard className="h-5 w-5" />
                ) : (
                  <User className="h-5 w-5" />
                )}
                <span className="text-[10px] hidden sm:block max-w-[60px] truncate">
                  {session.user?.name?.split(" ")[0] ?? "Account"}
                </span>
              </Link>
            ) : (
              <Link
                href="/auth/signin"
                className="flex flex-col items-center gap-0.5 px-1.5 sm:px-2 py-1 rounded-lg hover:bg-primary-50 transition-colors text-text-primary"
              >
                <User className="h-5 w-5" />
                <span className="text-[10px] hidden sm:block">Account</span>
              </Link>
            )}

            {/* Cart */}
            <button
              onClick={toggleCart}
              aria-label="Open cart"
              className="flex flex-col items-center gap-0.5 px-1.5 sm:px-2 py-1 rounded-lg hover:bg-primary-50 transition-colors text-text-primary relative"
            >
              <div className="relative">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 h-4 w-4 flex items-center justify-center rounded-full text-[10px] font-bold text-white bg-primary-gradient">
                    {totalItems > 9 ? "9+" : totalItems}
                  </span>
                )}
              </div>
              <span className="text-[10px] hidden sm:block">My cart</span>
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-white/50"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── Category navigation bar ───────────────────────────────────────── */}
      <div className="bg-white border-b border-border hidden md:block">
        <div className="max-w-7xl mx-auto px-4 flex items-center">
          {/* All category dropdown */}
          <div className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white text-sm font-medium cursor-pointer hover:bg-primary/90 transition-colors shrink-0">
            <Menu className="h-4 w-4" />
            All category
            <ChevronDown className="h-3.5 w-3.5 ml-auto" />
          </div>
          {/* Category links */}
          <nav className="flex items-center overflow-x-auto">
            {navCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                className="px-4 py-2.5 text-sm text-text-primary hover:text-primary whitespace-nowrap transition-colors border-b-2 border-transparent hover:border-primary"
              >
                {cat.name}
              </Link>
            ))}
            <Link
              href="/products"
              className="px-4 py-2.5 text-sm text-text-secondary hover:text-primary whitespace-nowrap transition-colors"
            >
              More ›
            </Link>
          </nav>
        </div>
      </div>

      {/* ── Mobile menu ───────────────────────────────────────────────────── */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-border px-4 py-3">
          <form onSubmit={handleSearch} className="flex mb-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="flex-1 h-10 px-4 border border-border rounded-l-md bg-white text-sm focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="h-10 px-4 rounded-r-md text-white bg-primary-gradient"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
          <div className="grid grid-cols-2 gap-1">
            {navCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-sm text-text-primary hover:text-primary hover:bg-primary-50 rounded-md transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
