import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCatalogProductsByCategory } from "@/lib/product-catalog";

export const dynamic = "force-dynamic";

export default async function BeautyProductsPage() {
  const beautyProducts = await getCatalogProductsByCategory("Beauty Products");

  return (
    <div className="bg-[linear-gradient(180deg,var(--dream-mist)_0%,#f9f6ff_48%,#ffffff_100%)]">
      <SiteHeader ctaHref="/shop" ctaLabel="Shop All" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-16 sm:px-8 lg:px-12">
        <section className="rounded-[2rem] border border-white/70 bg-white/70 p-7 shadow-[0_18px_44px_rgba(103,90,130,0.16)] sm:p-10">
          <p className="text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
            Collection
          </p>
          <h1 className="mt-2 font-display text-4xl text-[var(--dream-ink)] sm:text-5xl">
            Beauty products
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--dream-muted)] sm:text-base">
            Complete your nail routine with cuticle care and hydrating beauty
            essentials designed for healthy shine and long-lasting wear.
          </p>
          <Link
            href="/nail-sets"
            className="mt-5 inline-block rounded-full border border-[var(--dream-lilac)] px-5 py-2 text-xs font-semibold tracking-[0.12em] text-[var(--dream-ink)] uppercase"
          >
            Browse Nail Sets
          </Link>
        </section>

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {beautyProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
