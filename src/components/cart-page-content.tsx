"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { useCart } from "@/components/cart-provider";

export function CartPageContent() {
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [orderMessage, setOrderMessage] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "cancelled") {
      setOrderMessage("Checkout was cancelled. Your cart is still saved.");
    }
  }, []);

  const handleCheckout = async () => {
    setOrderMessage(null);

    if (!user) {
      setOrderMessage("Please sign in before placing an order.");
      return;
    }

    if (items.length === 0) {
      setOrderMessage("Your cart is empty.");
      return;
    }

    setIsSubmittingOrder(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.uid,
          email: user.email ?? null,
          items: items.map((item) => ({
            slug: item.slug,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
        }),
      });

      const payload = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !payload.url) {
        setOrderMessage(payload.error ?? "Could not start Stripe checkout.");
        return;
      }

      window.location.href = payload.url;
    } catch {
      setOrderMessage("We couldn't start checkout. Please try again.");
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <section className="rounded-[2rem] border border-white/70 bg-white/75 p-8 text-center shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-12">
        <h1 className="font-display text-4xl text-[var(--dream-ink)] sm:text-5xl">
          Your cart is empty
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[var(--dream-muted)] sm:text-base">
          Add your favorite nail sets and beauty essentials to start your
          DreamWave checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-[var(--dream-ink)] px-6 py-3 text-sm font-medium text-white"
        >
          Browse Shop
        </Link>
      </section>
    );
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
      <div className="space-y-4 rounded-[2rem] border border-white/70 bg-white/75 p-5 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-7">
        {items.map((item) => (
          <article
            key={item.slug}
            className="flex flex-col gap-4 rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/85 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h2 className="font-display text-2xl text-[var(--dream-ink)]">
                {item.name}
              </h2>
              <p className="text-sm text-[var(--dream-muted)]">${item.price} each</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-[var(--dream-lilac)] bg-white px-2 py-1">
                <button
                  onClick={() => updateQuantity(item.slug, item.quantity - 1)}
                  className="h-7 w-7 rounded-full text-sm text-[var(--dream-ink)]"
                >
                  -
                </button>
                <span className="min-w-7 text-center text-sm text-[var(--dream-ink)]">
                  {item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item.slug, item.quantity + 1)}
                  className="h-7 w-7 rounded-full text-sm text-[var(--dream-ink)]"
                >
                  +
                </button>
              </div>
              <button
                onClick={() => removeItem(item.slug)}
                className="rounded-full border border-[var(--dream-lilac)] px-4 py-2 text-xs font-semibold tracking-[0.1em] text-[var(--dream-ink)] uppercase"
              >
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>

      <aside className="h-fit rounded-[2rem] border border-[var(--dream-lilac)]/45 bg-[linear-gradient(150deg,#fff8fc_0%,#f2faf9_100%)] p-6 shadow-[0_12px_28px_rgba(96,80,120,0.1)] sm:p-8">
        <h2 className="font-display text-3xl text-[var(--dream-ink)]">Order Summary</h2>
        <div className="mt-4 space-y-2 text-sm text-[var(--dream-muted)]">
          <p className="flex items-center justify-between">
            <span>Subtotal</span>
            <span className="font-semibold text-[var(--dream-ink)]">${subtotal.toFixed(2)}</span>
          </p>
          <p className="flex items-center justify-between">
            <span>Shipping</span>
            <span className="font-semibold text-[var(--dream-ink)]">Calculated at checkout</span>
          </p>
        </div>
        <button
          onClick={() => {
            void handleCheckout();
          }}
          disabled={isSubmittingOrder}
          className="mt-5 w-full rounded-full bg-[var(--dream-ink)] px-5 py-3 text-sm font-medium text-white disabled:opacity-70"
        >
          Proceed to Checkout
        </button>
        <button
          onClick={clearCart}
          className="mt-3 w-full rounded-full border border-[var(--dream-lilac)] px-5 py-3 text-sm font-medium text-[var(--dream-ink)]"
        >
          Clear Cart
        </button>
        {orderMessage ? <p className="mt-3 text-sm text-[var(--dream-ink)]">{orderMessage}</p> : null}
        {!user ? (
          <Link
            href="/account"
            className="mt-3 inline-block text-sm font-semibold text-[var(--dream-ink)] underline-offset-4 hover:underline"
          >
            Sign in to place your order
          </Link>
        ) : null}
      </aside>
    </section>
  );
}
