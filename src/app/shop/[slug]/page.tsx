import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCatalogProductBySlug } from "@/lib/product-catalog";

type ProductDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = await getCatalogProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const galleryImages = product.imageUrls?.length
    ? product.imageUrls
    : product.imageUrl
      ? [product.imageUrl]
      : [];

  return (
    <div className="bg-[linear-gradient(180deg,var(--dream-mist)_0%,#fff6fb_45%,#ffffff_100%)]">
      <SiteHeader ctaHref="/cart" ctaLabel="View Cart" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-16 sm:px-8 lg:px-12">
        <section className="rounded-[2rem] border border-white/70 bg-white/75 p-7 shadow-[0_18px_44px_rgba(103,90,130,0.16)] sm:p-10">
          {galleryImages[0] ? (
            <img
              src={galleryImages[0]}
              alt={product.name}
              className="mb-5 h-72 w-full rounded-2xl object-cover"
            />
          ) : null}
          {galleryImages.length > 1 ? (
            <div className="mb-5 grid gap-3 sm:grid-cols-4">
              {galleryImages.slice(1).map((imageUrl, index) => (
                <img
                  key={`${imageUrl}-${index}`}
                  src={imageUrl}
                  alt={`${product.name} gallery ${index + 2}`}
                  className="h-24 w-full rounded-xl object-cover"
                />
              ))}
            </div>
          ) : null}
          <p className="text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
            {product.category}
          </p>
          <h1 className="mt-2 font-display text-4xl text-[var(--dream-ink)] sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--dream-muted)] sm:text-base">
            {product.description}
          </p>
          <p className="mt-5 text-2xl font-semibold text-[var(--dream-ink)]">
            ${product.price}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <AddToCartButton
              slug={product.slug}
              name={product.name}
              price={product.price}
              className="rounded-full bg-[var(--dream-ink)] px-6 py-3 text-sm font-medium text-white"
            />
            <Link
              href="/shop"
              className="rounded-full border border-[var(--dream-lilac)] px-6 py-3 text-sm font-medium text-[var(--dream-ink)]"
            >
              Back to Shop
            </Link>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          <article className="rounded-3xl border border-white/70 bg-[linear-gradient(135deg,#fff7fb_0%,#f2faf9_100%)] p-5">
            <h2 className="font-display text-2xl text-[var(--dream-ink)]">Wear Time</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--dream-muted)]">
              Typically 7-14 days with proper prep and application.
            </p>
          </article>
          <article className="rounded-3xl border border-white/70 bg-[linear-gradient(135deg,#fff7fb_0%,#f2faf9_100%)] p-5">
            <h2 className="font-display text-2xl text-[var(--dream-ink)]">What&apos;s Included</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--dream-muted)]">
              Premium product set, prep guide, and support from DreamWave.
            </p>
          </article>
          <article className="rounded-3xl border border-white/70 bg-[linear-gradient(135deg,#fff7fb_0%,#f2faf9_100%)] p-5">
            <h2 className="font-display text-2xl text-[var(--dream-ink)]">Shipping</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--dream-muted)]">
              Quick processing and tracked delivery on all orders.
            </p>
          </article>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
