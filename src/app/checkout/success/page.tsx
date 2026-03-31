"use client";

import Link from "next/link";
import {
  addDoc,
  collection,
  limit,
  query,
  serverTimestamp,
  where,
  getDocs,
} from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { useCart } from "@/components/cart-provider";
import { db } from "@/lib/firebase";

type CheckoutSessionItem = {
  slug: string;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
};

type CheckoutSessionPayload = {
  sessionId: string;
  paymentStatus: "paid" | string;
  amountSubtotal: number;
  amountTotal: number;
  customerEmail?: string | null;
  userId?: string | null;
  items: CheckoutSessionItem[];
};

export default function CheckoutSuccessPage() {
  const { user, loading } = useAuth();
  const { clearCart } = useCart();
  const [statusMessage, setStatusMessage] = useState("Finalizing your order...");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const processingRef = useRef(false);

  useEffect(() => {
    if (loading || !user || processingRef.current) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (!sessionId) {
      setErrorMessage("Missing checkout session. Please contact support.");
      setStatusMessage("Checkout confirmation is incomplete.");
      return;
    }

    processingRef.current = true;

    void (async () => {
      try {
        const checkoutResponse = await fetch(
          `/api/checkout/session?session_id=${encodeURIComponent(sessionId)}`,
          { cache: "no-store" },
        );

        const payload = (await checkoutResponse.json()) as CheckoutSessionPayload & { error?: string };

        if (!checkoutResponse.ok || payload.paymentStatus !== "paid") {
          setErrorMessage(payload.error ?? "Payment is not confirmed yet.");
          setStatusMessage("We couldn't confirm payment.");
          return;
        }

        if (payload.userId && payload.userId !== user.uid) {
          setErrorMessage("Please sign in with the same account used at checkout.");
          setStatusMessage("Account mismatch detected.");
          return;
        }

        const existingOrderQuery = query(
          collection(db, "orders"),
          where("stripeSessionId", "==", payload.sessionId),
          limit(1),
        );

        const existingOrderSnapshot = await getDocs(existingOrderQuery);
        if (existingOrderSnapshot.empty) {
          await addDoc(collection(db, "orders"), {
            userId: user.uid,
            email: payload.customerEmail ?? user.email ?? null,
            status: "paid",
            subtotal: payload.amountSubtotal,
            shipping: null,
            tax: null,
            total: payload.amountTotal,
            stripeSessionId: payload.sessionId,
            source: "stripe",
            items: payload.items.map((item) => ({
              slug: item.slug,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              lineTotal: item.lineTotal,
            })),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        clearCart();
        setStatusMessage("Payment received. Your order is confirmed.");
      } catch {
        setErrorMessage("We couldn't finalize your order automatically. Please contact support.");
        setStatusMessage("Order confirmation needs review.");
      }
    })();
  }, [clearCart, loading, user]);

  return (
    <div className="bg-[linear-gradient(180deg,var(--dream-mist)_0%,#fff6fb_45%,#ffffff_100%)]">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 pb-16 pt-16 sm:px-8 lg:px-12">
        <section className="rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-10">
          <p className="text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
            Checkout
          </p>
          <h1 className="mt-2 font-display text-4xl text-[var(--dream-ink)] sm:text-5xl">
            Thank you for your order
          </h1>
          <p className="mt-4 text-sm text-[var(--dream-muted)]">{statusMessage}</p>
          {errorMessage ? <p className="mt-2 text-sm text-[var(--dream-ink)]">{errorMessage}</p> : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/account"
              className="rounded-full bg-[var(--dream-ink)] px-5 py-3 text-xs font-semibold tracking-[0.1em] text-white uppercase"
            >
              View My Orders
            </Link>
            <Link
              href="/shop"
              className="rounded-full border border-[var(--dream-lilac)] px-5 py-3 text-xs font-semibold tracking-[0.1em] text-[var(--dream-ink)] uppercase"
            >
              Continue Shopping
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
