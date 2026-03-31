import Link from "next/link";
import { AddToCartButton } from "@/components/add-to-cart-button";
import type { Product } from "@/data/store";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-[0_12px_25px_rgba(96,80,120,0.14)]">
      {product.imageUrl ? (
        <img
          src={product.imageUrl}
          alt={product.name}
          className="mb-4 h-48 w-full rounded-2xl object-cover"
        />
      ) : null}
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold tracking-[0.12em] text-[var(--dream-muted)] uppercase">
          {product.category}
        </p>
        {product.badge ? (
          <span className="rounded-full bg-[var(--dream-lilac)]/30 px-3 py-1 text-[10px] font-semibold tracking-[0.1em] text-[var(--dream-ink)] uppercase">
            {product.badge}
          </span>
        ) : null}
      </div>
      <h3 className="mt-3 font-display text-xl text-[var(--dream-ink)]">
        {product.name}
      </h3>
      <p className="mt-2 text-sm leading-6 text-[var(--dream-muted)]">
        {product.description}
      </p>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-lg font-semibold text-[var(--dream-ink)]">
          ${product.price}
        </span>
        <AddToCartButton slug={product.slug} name={product.name} price={product.price} />
      </div>
      <Link
        href={`/shop/${product.slug}`}
        className="mt-4 inline-block text-xs font-semibold tracking-[0.1em] text-[var(--dream-ink)] uppercase underline-offset-4 hover:underline"
      >
        View Details
      </Link>
    </article>
  );
}
