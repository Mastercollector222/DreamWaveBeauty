import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const values = [
  "Premium materials and wear comfort",
  "Dream-inspired, trend-conscious design",
  "Care-forward beauty essentials",
  "Supportive and personal customer service",
];

export default function AboutPage() {
  return (
    <div className="bg-[linear-gradient(180deg,var(--dream-mist)_0%,#fff8fc_45%,#ffffff_100%)]">
      <SiteHeader ctaHref="/shop" ctaLabel="Shop Now" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-16 sm:px-8 lg:px-12">
        <section className="rounded-[2rem] border border-white/70 bg-white/70 p-7 shadow-[0_18px_44px_rgba(103,90,130,0.16)] sm:p-10">
          <p className="text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
            About DreamWave Beauty
          </p>
          <h1 className="mt-2 font-display text-4xl text-[var(--dream-ink)] sm:text-5xl">
            We make beauty feel magical and wearable.
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--dream-muted)] sm:text-base">
            DreamWave Beauty was created for beauty lovers who want artistry and
            everyday practicality in one. Our brand blends soft fantasy,
            premium quality, and expressive style so your nail and self-care
            routine always feels elevated.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          {values.map((value) => (
            <article
              key={value}
              className="rounded-3xl border border-white/70 bg-[linear-gradient(135deg,#fff7fb_0%,#f0f8f8_100%)] p-6 shadow-[0_12px_25px_rgba(96,80,120,0.12)]"
            >
              <p className="text-sm leading-7 text-[var(--dream-ink)]">{value}</p>
            </article>
          ))}
        </section>

        <section className="rounded-[2rem] border border-[var(--dream-lilac)]/40 bg-white/75 p-7 text-center sm:p-10">
          <h2 className="font-display text-3xl text-[var(--dream-ink)] sm:text-4xl">
            Ready to find your wave?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--dream-muted)] sm:text-base">
            Explore our latest sets and beauty favorites curated for glow,
            confidence, and effortless style.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-block rounded-full bg-[var(--dream-ink)] px-6 py-3 text-sm font-medium text-white"
          >
            Shop Collection
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
