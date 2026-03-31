"use client";

import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  type Timestamp,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { useAdminAccess } from "@/components/use-admin-access";

type CustomerRecord = {
  id: string;
  email?: string | null;
  displayName?: string | null;
  phone?: string | null;
  addressLine1?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  updatedAt?: Timestamp;
};

const formatTimestamp = (value?: Timestamp) => {
  if (!value) {
    return "Unknown";
  }

  return value.toDate().toLocaleString();
};

export function AdminCustomersContent() {
  const { user, loading, isAdmin, checkingAdmin } = useAdminAccess();
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);

  useEffect(() => {
    if (!isAdmin) {
      setCustomers([]);
      return;
    }

    const unsubscribe = onSnapshot(
      query(collection(db, "users"), orderBy("updatedAt", "desc"), limit(200)),
      (snapshot) => {
        setCustomers(
          snapshot.docs.map((item) => {
            const data = item.data() as Omit<CustomerRecord, "id">;
            return {
              id: item.id,
              ...data,
            };
          }),
        );
      },
    );

    return () => unsubscribe();
  }, [isAdmin]);

  if (loading || checkingAdmin) {
    return <p className="text-sm text-[var(--dream-muted)]">Loading admin access...</p>;
  }

  if (!user) {
    return <p className="text-sm text-[var(--dream-muted)]">Please sign in to continue.</p>;
  }

  if (!isAdmin) {
    return (
      <p className="text-sm text-[var(--dream-muted)]">
        Admin access not found. Create `admins/{user.uid}` in Firestore to grant access.
      </p>
    );
  }

  return (
    <section className="space-y-4 rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-10">
      <div>
        <h2 className="font-display text-4xl text-[var(--dream-ink)]">Customer Directory</h2>
        <p className="mt-2 text-sm text-[var(--dream-muted)]">
          View saved customer account and profile data.
        </p>
      </div>

      <div className="space-y-3">
        {customers.map((customer) => (
          <article
            key={customer.id}
            className="rounded-xl border border-[var(--dream-lilac)]/45 bg-white/85 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[var(--dream-ink)]">
                  {customer.displayName || "Unnamed Customer"}
                </p>
                <p className="text-sm text-[var(--dream-muted)]">{customer.email || customer.id}</p>
              </div>
              <p className="text-xs text-[var(--dream-muted)]">{formatTimestamp(customer.updatedAt)}</p>
            </div>
            <div className="mt-3 grid gap-2 text-sm text-[var(--dream-muted)] sm:grid-cols-2">
              <p>Phone: {customer.phone || "-"}</p>
              <p>
                Address: {customer.addressLine1 || "-"}
                {customer.city ? `, ${customer.city}` : ""}
                {customer.state ? `, ${customer.state}` : ""}
                {customer.postalCode ? ` ${customer.postalCode}` : ""}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
