import Link from "next/link";

const footerLinks = [
  { href: "/shop", label: "Shop" },
  { href: "/nail-sets", label: "Nail Sets" },
  { href: "/beauty-products", label: "Beauty Products" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/70 bg-white/55 py-7">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 text-center text-sm text-[var(--dream-muted)] sm:px-8 sm:text-left lg:px-12">
        <p>© {new Date().getFullYear()} DreamWave Beauty. All rights reserved.</p>
        <div className="flex flex-wrap gap-4 text-xs tracking-wide uppercase">
          {footerLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
