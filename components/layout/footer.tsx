import Link from "next/link";
import { ShoppingBag, Github, Linkedin } from "lucide-react";

const footerLinks = {
  Shop: [
    { label: "All products", href: "/products" },
    { label: "Wishlist", href: "/wishlist" },
    { label: "Cart", href: "/cart" },
  ],
  Help: [
    { label: "FAQ", href: "/faq" },
    { label: "Contact us", href: "/contact" },
    { label: "About this project", href: "/about" },
  ],
  Account: [
    { label: "Sign in", href: "/auth/signin" },
    { label: "Create account", href: "/auth/signup" },
    { label: "Orders and profile", href: "/profile" },
  ],
  Legal: [
    { label: "Privacy policy", href: "/privacy" },
    { label: "Terms and conditions", href: "/terms" },
  ],
};

export function Footer() {
  return (
    <footer className="mt-auto bg-primary-800 text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-6">
          <div className="col-span-2">
            <Link href="/" className="mb-4 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-600">
                <ShoppingBag className="h-[18px] w-[18px] text-marigold" aria-hidden />
              </span>
              <span className="font-display text-[22px] font-bold tracking-tight">NexMart</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/75">
              A working demo store built with Next.js, Prisma and PostgreSQL by Ahmad Abbas
              Hussain.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <a
                href="https://github.com/ahmedabbas52233-a11y/NexMart"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Source code on GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
              >
                <Github className="h-4 w-4" aria-hidden />
              </a>
              <a
                href="https://www.linkedin.com/in/ahmadabbashussain"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ahmad Abbas Hussain on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
              >
                <Linkedin className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h2 className="mb-3 text-sm font-semibold">{title}</h2>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-white/75 transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-white/60 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} NexMart. Portfolio project: no real payments are taken.
        </p>
      </div>
    </footer>
  );
}
