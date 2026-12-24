import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { getNavCategories } from "@/lib/categories";
import { Providers } from "@/components/layout/providers";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";

// Self-hosted (no build-time request to Google Fonts). Inter is licensed
// under the SIL Open Font License.
const inter = localFont({
  src: "./fonts/inter-latin-var.woff2",
  display: "swap",
  variable: "--font-inter",
  weight: "100 900",
});

// Display face for headings. SIL Open Font License.
const bricolage = localFont({
  src: "./fonts/bricolage-latin-var.woff2",
  display: "swap",
  variable: "--font-display",
  weight: "200 800",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL ?? "https://nex-mart-chi.vercel.app"),
  title: {
    default: "NexMart: everyday products with a real cart and checkout",
    template: "%s | NexMart",
  },
  description:
    "A full-stack demo store with 40 products across electronics, clothing, home, sports and beauty. Built with Next.js 16, Prisma 7 and PostgreSQL. No real payments are taken.",
  keywords: ["next.js", "e-commerce", "prisma", "postgresql", "portfolio", "online store"],
  authors: [{ name: "Ahmad Abbas Hussain", url: "https://www.linkedin.com/in/ahmadabbashussain" }],
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "NexMart",
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await getNavCategories();

  return (
    <html lang="en-GB" className={`${inter.variable} ${bricolage.variable}`}>
      <body className="min-h-screen bg-background font-sans antialiased">
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Header categories={categories} />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
