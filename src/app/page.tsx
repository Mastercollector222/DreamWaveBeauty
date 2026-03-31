import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCatalogFeaturedProducts } from "@/lib/product-catalog";

const benefits = [
  "Salon look from home",
  "Long-lasting premium quality",
  "Dreamy custom aesthetics",
  "Fast shipping and easy support",
];

export const dynamic = "force-dynamic";

export default async function Home() {
  const featuredProducts = await getCatalogFeaturedProducts(4);

  return (
    <div className="bg-[linear-gradient(180deg,var(--dream-mist)_0%,#fff6fb_45%,#ffffff_100%)]">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-5 pb-16 sm:px-8 lg:px-12">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white/65 p-6 shadow-[0_24px_60px_rgba(129,97,169,0.2)] backdrop-blur-sm sm:p-10">
          <div className="absolute -top-20 -right-12 h-48 w-48 rounded-full bg-[radial-gradient(circle,#f9d9ea_0%,transparent_70%)]" />
          <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,#d2f2f0_0%,transparent_70%)]" />
          <div className="relative grid gap-8 lg:grid-cols-[1.08fr_1fr] lg:items-center">
            <div className="space-y-5">
              <p className="inline-block rounded-full bg-white/80 px-4 py-2 text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
                New Collection Live
              </p>
              <h1 className="font-display text-4xl leading-tight text-[var(--dream-ink)] sm:text-5xl">
                Luxury nail sets and beauty essentials with a dreamy finish.
              </h1>
              <p className="max-w-xl text-base leading-7 text-[var(--dream-muted)] sm:text-lg">
                Discover handcrafted nail designs and self-care favorites made
                to elevate your glow. DreamWave Beauty blends soft fantasy with
                polished, everyday confidence.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/shop"
                  className="rounded-full bg-[var(--dream-ink)] px-6 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(62,59,97,0.32)]"
                >
                  Shop Now
                </Link>
                <Link
                  href="/about"
                  className="rounded-full border border-[var(--dream-lilac)] bg-white/70 px-6 py-3 text-sm font-medium text-[var(--dream-ink)] transition hover:bg-white"
                >
                  Our Story
                </Link>
              </div>
            </div>
            <div className="relative overflow-hidden rounded-[1.5rem] border border-white/80 bg-white/60 p-3 shadow-[0_18px_45px_rgba(119,90,153,0.22)]">
              <Image
                src="/assets/dreamwave-banner.png"
                alt="DreamWave Beauty banner"
                width={1024}
                height={576}
                className="h-auto w-full rounded-[1.2rem] object-cover"
                priority
              />
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
                Shop Categories
              </p>
              <h2 className="font-display text-3xl text-[var(--dream-ink)] sm:text-4xl">
                Find your wave
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-sm font-medium text-[var(--dream-ink)] underline-offset-4 hover:underline"
            >
              View all products
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <article className="relative overflow-hidden rounded-3xl border border-white/70 bg-[linear-gradient(140deg,#ffe8f2_0%,#f5ebff_58%,#dcf5f4_100%)] p-7 shadow-[0_12px_34px_rgba(148,115,176,0.22)]">
              <h3 className="font-display text-2xl text-[var(--dream-ink)]">
                Signature Nail Sets
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-6 text-[var(--dream-muted)]">
                Press-on collections inspired by iridescent waves, soft pearls,
                and cosmic shimmer.
              </p>
              <Link
                href="/nail-sets"
                className="mt-5 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[var(--dream-ink)] shadow-sm transition hover:-translate-y-0.5"
              >
                Explore Nail Sets
              </Link>
            </article>
            <article className="relative overflow-hidden rounded-3xl border border-white/70 bg-[linear-gradient(150deg,#e7f8f5_0%,#f4ebff_55%,#ffe8f1_100%)] p-7 shadow-[0_12px_34px_rgba(106,139,158,0.2)]">
              <h3 className="font-display text-2xl text-[var(--dream-ink)]">
                Beauty Essentials
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-6 text-[var(--dream-muted)]">
                Cuticle care, hand treatments, and glow-boosting favorites to
                complete your ritual.
              </p>
              <Link
                href="/beauty-products"
                className="mt-5 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[var(--dream-ink)] shadow-sm transition hover:-translate-y-0.5"
              >
                Explore Beauty Care
              </Link>
            </article>
          </div>
        </section>

        <section className="space-y-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
              Best Sellers
            </p>
            <h2 className="font-display text-3xl text-[var(--dream-ink)] sm:text-4xl">
              Featured products
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>

        <section
          className="grid gap-6 rounded-[2rem] border border-white/70 bg-white/70 p-7 shadow-[0_18px_44px_rgba(103,90,130,0.16)] md:grid-cols-[1.2fr_1fr]"
        >
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
              Why DreamWave Beauty
            </p>
            <h2 className="font-display text-3xl text-[var(--dream-ink)] sm:text-4xl">
              Beauty that feels magical and wearable.
            </h2>
            <p className="text-sm leading-7 text-[var(--dream-muted)] sm:text-base">
              Every set and every formula is selected to blend quality,
              comfort, and trend-forward design. We craft products for beauty
              lovers who want a polished look that still feels fun, expressive,
              and easy to wear.
            </p>
          </div>
          <ul className="grid gap-3 text-sm text-[var(--dream-ink)]">
            {benefits.map((benefit) => (
              <li
                key={benefit}
                className="rounded-2xl bg-[linear-gradient(130deg,#fff7fb_0%,#eff8f8_100%)] px-4 py-3"
              >
                {benefit}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[2rem] border border-[var(--dream-lilac)]/40 bg-[linear-gradient(135deg,#fff4fb_0%,#f0fbfa_100%)] px-6 py-8 text-center shadow-[0_16px_34px_rgba(112,102,148,0.18)] sm:px-10">
          <p className="text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
            Stay in the loop
          </p>
          <h2 className="mt-3 font-display text-3xl text-[var(--dream-ink)] sm:text-4xl">
            Get launch drops and beauty updates
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[var(--dream-muted)] sm:text-base">
            Be first to know about new nail sets, limited collections, and
            DreamWave beauty bundles.
          </p>
          <form className="mx-auto mt-6 flex max-w-xl flex-col gap-3 sm:flex-row">
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full rounded-full border border-[var(--dream-lilac)]/50 bg-white px-5 py-3 text-sm text-[var(--dream-ink)] outline-none ring-[var(--dream-lilac)]/50 placeholder:text-[var(--dream-muted)] focus:ring-2"
            />
            <Link
              href="/contact"
              className="rounded-full bg-[var(--dream-ink)] px-6 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5"
            >
              Join DreamList
            </Link>
          </form>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
