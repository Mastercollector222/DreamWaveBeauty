"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { Product, ProductCategory } from "@/data/store";

type SortOption = "featured" | "price-asc" | "price-desc" | "name-asc";

type ShopCatalogProps = {
  products: Product[];
};

export function ShopCatalog({ products }: ShopCatalogProps) {
  const [category, setCategory] = useState<ProductCategory | "All">("All");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const visibleProducts = useMemo(() => {
    const filtered =
      category === "All"
        ? [...products]
        : products.filter((product) => product.category === category);

    switch (sortBy) {
      case "price-asc":
        return filtered.sort((a, b) => a.price - b.price);
      case "price-desc":
        return filtered.sort((a, b) => b.price - a.price);
      case "name-asc":
        return filtered.sort((a, b) => a.name.localeCompare(b.name));
      case "featured":
      default:
        return filtered;
    }
  }, [category, products, sortBy]);

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 rounded-3xl border border-white/70 bg-white/75 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-wrap gap-2">
          {["All", "Nail Sets", "Beauty Products"].map((option) => (
            <button
              key={option}
              onClick={() => setCategory(option as ProductCategory | "All")}
              className={`rounded-full border px-4 py-2 text-xs font-semibold tracking-[0.1em] uppercase transition ${
                category === option
                  ? "border-[var(--dream-ink)] bg-[var(--dream-ink)] text-white"
                  : "border-[var(--dream-lilac)] text-[var(--dream-ink)]"
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-[var(--dream-muted)]">
          Sort by
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortOption)}
            className="rounded-full border border-[var(--dream-lilac)] bg-white px-4 py-2 text-sm text-[var(--dream-ink)] outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProducts.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </section>
  );
}
