"use client";

import { useCart } from "@/components/cart-provider";

type AddToCartButtonProps = {
  slug: string;
  name?: string;
  price?: number;
  className?: string;
};

export function AddToCartButton({ slug, name, price, className }: AddToCartButtonProps) {
  const { addItem } = useCart();

  return (
    <button
      onClick={() =>
        addItem(
          slug,
          name && typeof price === "number"
            ? {
                name,
                price,
              }
            : undefined,
        )
      }
      className={
        className ??
        "rounded-full border border-[var(--dream-lilac)] px-4 py-2 text-xs font-medium text-[var(--dream-ink)] transition hover:bg-[var(--dream-lilac)]/20"
      }
    >
      Add to Cart
    </button>
  );
}
