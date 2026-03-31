"use client";

import Link from "next/link";
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  type Timestamp,
} from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { db } from "@/lib/firebase";
import { useAdminAccess } from "@/components/use-admin-access";

type OrderRecord = {
  id: string;
  status: string;
  total?: number;
  subtotal?: number;
  createdAt?: Timestamp;
  email?: string | null;
};

type CustomerRecord = {
  id: string;
  email?: string | null;
  displayName?: string | null;
  updatedAt?: Timestamp;
};

type VisitorSession = {
  id: string;
  lastSeenAtMs?: number;
  hasVisitedCart?: boolean;
  hasReachedCheckoutSuccess?: boolean;
};

const activeWindowMs = 5 * 60 * 1000;

const formatTimestamp = (value?: Timestamp) => {
  if (!value) {
    return "Just now";
  }

  return value.toDate().toLocaleString();
};

export function AdminDashboardContent() {
  const { user, loading, isAdmin, checkingAdmin } = useAdminAccess();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [sessions, setSessions] = useState<VisitorSession[]>([]);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 30000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setOrders([]);
      setCustomers([]);
      setSessions([]);
      return;
    }

    const ordersQuery = query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(100));
    const customersQuery = query(collection(db, "users"), orderBy("updatedAt", "desc"), limit(100));
    const sessionsQuery = query(
      collection(db, "visitorSessions"),
      orderBy("lastSeenAtMs", "desc"),
      limit(300),
    );

    const unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
      setOrders(
        snapshot.docs.map((item) => {
          const data = item.data() as Omit<OrderRecord, "id">;
          return {
            id: item.id,
            ...data,
          };
        }),
      );
    });

    const unsubscribeCustomers = onSnapshot(customersQuery, (snapshot) => {
      setCustomers(
        snapshot.docs.map((item) => {
          const data = item.data() as Omit<CustomerRecord, "id">;
          return {
            id: item.id,
            ...data,
          };
        }),
      );
    });

    const unsubscribeSessions = onSnapshot(sessionsQuery, (snapshot) => {
      setSessions(
        snapshot.docs.map((item) => {
          const data = item.data() as Omit<VisitorSession, "id">;
          return {
            id: item.id,
            ...data,
          };
        }),
      );
    });

    return () => {
      unsubscribeOrders();
      unsubscribeCustomers();
      unsubscribeSessions();
    };
  }, [isAdmin]);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, order) => sum + Number(order.total ?? order.subtotal ?? 0), 0),
    [orders],
  );

  const activeVisitors = useMemo(
    () =>
      sessions.filter(
        (session) => (session.lastSeenAtMs ?? 0) >= now - activeWindowMs,
      ).length,
    [now, sessions],
  );

  const cartIntentSessions = useMemo(
    () => sessions.filter((session) => session.hasVisitedCart).length,
    [sessions],
  );

  const checkoutSuccessSessions = useMemo(
    () => sessions.filter((session) => session.hasReachedCheckoutSuccess).length,
    [sessions],
  );

  const paidOrders = useMemo(
    () => orders.filter((order) => order.status === "paid").length,
    [orders],
  );

  const cartRate = useMemo(
    () => (sessions.length > 0 ? (cartIntentSessions / sessions.length) * 100 : 0),
    [cartIntentSessions, sessions.length],
  );

  const checkoutRate = useMemo(
    () => (cartIntentSessions > 0 ? (checkoutSuccessSessions / cartIntentSessions) * 100 : 0),
    [cartIntentSessions, checkoutSuccessSessions],
  );

  if (loading || checkingAdmin) {
    return <p className="text-sm text-[var(--dream-muted)]">Loading dashboard access...</p>;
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
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article className="rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/80 p-5">
          <p className="text-xs tracking-[0.1em] text-[var(--dream-muted)] uppercase">Active Visitors</p>
          <p className="mt-2 font-display text-4xl text-[var(--dream-ink)]">{activeVisitors}</p>
        </article>
        <article className="rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/80 p-5">
          <p className="text-xs tracking-[0.1em] text-[var(--dream-muted)] uppercase">Total Orders</p>
          <p className="mt-2 font-display text-4xl text-[var(--dream-ink)]">{orders.length}</p>
        </article>
        <article className="rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/80 p-5">
          <p className="text-xs tracking-[0.1em] text-[var(--dream-muted)] uppercase">Total Revenue</p>
          <p className="mt-2 font-display text-4xl text-[var(--dream-ink)]">${totalRevenue.toFixed(2)}</p>
        </article>
        <article className="rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/80 p-5">
          <p className="text-xs tracking-[0.1em] text-[var(--dream-muted)] uppercase">Customers</p>
          <p className="mt-2 font-display text-4xl text-[var(--dream-ink)]">{customers.length}</p>
        </article>
        <article className="rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/80 p-5">
          <p className="text-xs tracking-[0.1em] text-[var(--dream-muted)] uppercase">Session to Cart</p>
          <p className="mt-2 font-display text-4xl text-[var(--dream-ink)]">{cartRate.toFixed(1)}%</p>
          <p className="text-xs text-[var(--dream-muted)]">{cartIntentSessions} of {sessions.length} sessions</p>
        </article>
        <article className="rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/80 p-5">
          <p className="text-xs tracking-[0.1em] text-[var(--dream-muted)] uppercase">Cart to Paid</p>
          <p className="mt-2 font-display text-4xl text-[var(--dream-ink)]">{checkoutRate.toFixed(1)}%</p>
          <p className="text-xs text-[var(--dream-muted)]">{checkoutSuccessSessions} converted sessions</p>
        </article>
        <article className="rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/80 p-5">
          <p className="text-xs tracking-[0.1em] text-[var(--dream-muted)] uppercase">Paid Orders</p>
          <p className="mt-2 font-display text-4xl text-[var(--dream-ink)]">{paidOrders}</p>
          <p className="text-xs text-[var(--dream-muted)]">Stripe-confirmed payments</p>
        </article>
      </section>

      <section className="rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-10">
        <h2 className="font-display text-3xl text-[var(--dream-ink)]">Admin Tools</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/admin/orders"
            className="rounded-full bg-[var(--dream-ink)] px-5 py-3 text-xs font-semibold tracking-[0.1em] text-white uppercase"
          >
            Manage Orders
          </Link>
          <Link
            href="/admin/products"
            className="rounded-full border border-[var(--dream-lilac)] px-5 py-3 text-xs font-semibold tracking-[0.1em] text-[var(--dream-ink)] uppercase"
          >
            Manage Products
          </Link>
          <Link
            href="/admin/customers"
            className="rounded-full border border-[var(--dream-lilac)] px-5 py-3 text-xs font-semibold tracking-[0.1em] text-[var(--dream-ink)] uppercase"
          >
            View Customers
          </Link>
          <Link
            href="/admin/visitors"
            className="rounded-full border border-[var(--dream-lilac)] px-5 py-3 text-xs font-semibold tracking-[0.1em] text-[var(--dream-ink)] uppercase"
          >
            Visitor Intelligence
          </Link>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-[0_12px_28px_rgba(96,80,120,0.12)]">
          <h3 className="font-display text-2xl text-[var(--dream-ink)]">Recent Orders</h3>
          <div className="mt-4 space-y-3">
            {orders.slice(0, 8).map((order) => (
              <div key={order.id} className="rounded-xl border border-[var(--dream-lilac)]/40 bg-white/80 p-3">
                <p className="text-xs text-[var(--dream-muted)]">{formatTimestamp(order.createdAt)}</p>
                <p className="text-sm font-semibold text-[var(--dream-ink)]">{order.id}</p>
                <p className="text-sm text-[var(--dream-muted)]">{order.email ?? "Unknown email"}</p>
                <p className="text-sm text-[var(--dream-ink)] capitalize">{order.status}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-[0_12px_28px_rgba(96,80,120,0.12)]">
          <h3 className="font-display text-2xl text-[var(--dream-ink)]">Recent Customers</h3>
          <div className="mt-4 space-y-3">
            {customers.slice(0, 8).map((customer) => (
              <div key={customer.id} className="rounded-xl border border-[var(--dream-lilac)]/40 bg-white/80 p-3">
                <p className="text-sm font-semibold text-[var(--dream-ink)]">
                  {customer.displayName || "Unnamed Customer"}
                </p>
                <p className="text-sm text-[var(--dream-muted)]">{customer.email || customer.id}</p>
                <p className="text-xs text-[var(--dream-muted)]">{formatTimestamp(customer.updatedAt)}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
