"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { useAuth } from "@/components/auth-provider";

const navItems = [
  { href: "/shop", label: "Shop" },
  { href: "/nail-sets", label: "Nail Sets" },
  { href: "/beauty-products", label: "Beauty Products" },
  { href: "/about", label: "About" },
  { href: "/account", label: "Account" },
];

type SiteHeaderProps = {
  ctaHref?: string;
  ctaLabel?: string;
};

export function SiteHeader({
  ctaHref = "/contact",
  ctaLabel = "Contact",
}: SiteHeaderProps) {
  const { totalItems } = useCart();
  const { user, loading, signInWithGoogle, signOutUser } = useAuth();

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
      <Link href="/" className="flex items-center gap-3">
        <Image
          src="/assets/dreamwave-logo.png"
          alt="DreamWave Beauty logo"
          width={48}
          height={48}
          className="h-12 w-12 rounded-full object-cover"
          priority
        />
        <div>
          <p className="font-display text-2xl leading-none text-[var(--dream-ink)]">
            DreamWave
          </p>
          <p className="text-xs tracking-[0.18em] text-[var(--dream-muted)] uppercase">
            Nail & Beauty
          </p>
        </div>
      </Link>
      <nav className="hidden items-center gap-6 text-sm text-[var(--dream-ink)] md:flex">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="transition hover:text-[var(--dream-gold)]"
          >
            {item.label}
          </Link>
        ))}
        <Link
          href="/cart"
          className="rounded-full border border-[var(--dream-lilac)]/80 bg-white/70 px-4 py-2"
        >
          Cart ({totalItems})
        </Link>
        <Link
          href={ctaHref}
          className="rounded-full bg-white/70 px-4 py-2 shadow-[0_6px_20px_rgba(186,116,161,0.18)] transition hover:-translate-y-0.5"
        >
          {ctaLabel}
        </Link>
        {loading ? (
          <span className="text-xs text-[var(--dream-muted)]">Loading...</span>
        ) : user ? (
          <button
            onClick={() => {
              void signOutUser();
            }}
            className="rounded-full border border-[var(--dream-lilac)] px-4 py-2 text-xs font-semibold tracking-[0.1em] text-[var(--dream-ink)] uppercase"
          >
            Sign Out
          </button>
        ) : (
          <details className="relative">
            <summary className="list-none cursor-pointer rounded-full bg-[var(--dream-ink)] px-4 py-2 text-xs font-semibold tracking-[0.1em] text-white uppercase">
              Sign In
            </summary>
            <div className="absolute right-0 z-20 mt-2 w-48 rounded-2xl border border-[var(--dream-lilac)]/70 bg-white p-2 shadow-[0_12px_28px_rgba(96,80,120,0.2)]">
              <button
                onClick={() => {
                  void signInWithGoogle();
                }}
                className="w-full rounded-xl px-3 py-2 text-left text-xs font-semibold tracking-[0.08em] text-[var(--dream-ink)] uppercase hover:bg-[var(--dream-mist)]"
              >
                Google
              </button>
              <Link
                href="/account"
                className="mt-1 block w-full rounded-xl px-3 py-2 text-left text-xs font-semibold tracking-[0.08em] text-[var(--dream-ink)] uppercase hover:bg-[var(--dream-mist)]"
              >
                Email / Password
              </Link>
            </div>
          </details>
        )}
      </nav>
    </header>
  );
}
