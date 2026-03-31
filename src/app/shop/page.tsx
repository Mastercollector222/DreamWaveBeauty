import Link from "next/link";
import { ShopCatalog } from "@/components/shop-catalog";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCatalogProducts } from "@/lib/product-catalog";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const products = await getCatalogProducts();

  return (
    <div className="bg-[linear-gradient(180deg,var(--dream-mist)_0%,#fff6fb_45%,#ffffff_100%)]">
      <SiteHeader ctaHref="/contact" ctaLabel="Need Help?" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-16 sm:px-8 lg:px-12">
        <section className="rounded-[2rem] border border-white/70 bg-white/70 p-7 shadow-[0_18px_44px_rgba(103,90,130,0.16)] sm:p-10">
          <p className="text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
            DreamWave Shop
          </p>
          <h1 className="mt-2 font-display text-4xl text-[var(--dream-ink)] sm:text-5xl">
            All products
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--dream-muted)] sm:text-base">
            Browse our complete collection of premium nail sets and beauty
            essentials designed to give you a polished, dreamy finish.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-xs uppercase tracking-[0.12em]">
            <Link
              href="/nail-sets"
              className="rounded-full border border-[var(--dream-lilac)] px-4 py-2 text-[var(--dream-ink)]"
            >
              Nail Sets
            </Link>
            <Link
              href="/beauty-products"
              className="rounded-full border border-[var(--dream-lilac)] px-4 py-2 text-[var(--dream-ink)]"
            >
              Beauty Products
            </Link>
          </div>
        </section>

        <ShopCatalog products={products} />
      </main>
      <SiteFooter />
    </div>
  );
}
