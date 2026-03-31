"use client";

import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  type Timestamp,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { db } from "@/lib/firebase";

type AdminOrderItem = {
  slug: string;
  name: string;
  quantity: number;
};

type AdminOrder = {
  id: string;
  email: string | null;
  userId: string;
  status: string;
  total: number;
  subtotal?: number;
  createdAt?: Timestamp;
  items: AdminOrderItem[];
};

const statuses = ["pending", "processing", "shipped", "completed", "cancelled"] as const;

const formatTimestamp = (value?: Timestamp) => {
  if (!value) {
    return "Just now";
  }

  return value.toDate().toLocaleString();
};

export function AdminOrdersContent() {
  const { user, loading } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setCheckingAdmin(false);
      setIsAdmin(false);
      return;
    }

    const unsubscribeAdmin = onSnapshot(doc(db, "admins", user.uid), (snapshot) => {
      setIsAdmin(snapshot.exists());
      setCheckingAdmin(false);
    });

    return () => unsubscribeAdmin();
  }, [user]);

  useEffect(() => {
    if (!user || !isAdmin) {
      setOrders([]);
      setLoadingOrders(false);
      return;
    }

    const ordersQuery = query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(100));
    const unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
      setLoadingOrders(false);
      setOrders(
        snapshot.docs.map((orderDoc) => {
          const data = orderDoc.data() as Omit<AdminOrder, "id">;
          return {
            id: orderDoc.id,
            ...data,
          };
        }),
      );
    });

    return () => unsubscribeOrders();
  }, [isAdmin, user]);

  const handleStatusChange = async (orderId: string, status: string) => {
    setMessage(null);

    try {
      await updateDoc(doc(db, "orders", orderId), { status });
      setMessage(`Order ${orderId} updated to ${status}.`);
    } catch {
      setMessage("Could not update order status.");
    }
  };

  if (loading || checkingAdmin) {
    return <p className="text-sm text-[var(--dream-muted)]">Loading admin access...</p>;
  }

  if (!user) {
    return <p className="text-sm text-[var(--dream-muted)]">Please sign in to continue.</p>;
  }

  if (!isAdmin) {
    return (
      <p className="text-sm text-[var(--dream-muted)]">
        Admin access not found. Create `admins/{user.uid}` in Firestore to grant dashboard access.
      </p>
    );
  }

  return (
    <section className="rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-10">
      <h2 className="font-display text-4xl text-[var(--dream-ink)]">Order Dashboard</h2>
      <p className="mt-3 text-sm text-[var(--dream-muted)]">
        Manage customer orders and update fulfillment status.
      </p>
      {message ? <p className="mt-4 text-sm text-[var(--dream-ink)]">{message}</p> : null}
      {loadingOrders ? <p className="mt-4 text-sm text-[var(--dream-muted)]">Loading orders...</p> : null}

      <div className="mt-6 space-y-4">
        {orders.map((order) => (
          <article key={order.id} className="rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/85 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-[0.08em] text-[var(--dream-muted)] uppercase">
                {order.id}
              </p>
              <p className="text-xs text-[var(--dream-muted)]">{formatTimestamp(order.createdAt)}</p>
            </div>
            <p className="mt-2 text-sm text-[var(--dream-ink)]">Customer: {order.email ?? order.userId}</p>
            <p className="text-sm text-[var(--dream-ink)]">Total: ${Number(order.total ?? order.subtotal ?? 0).toFixed(2)}</p>
            <label className="mt-3 block text-xs font-semibold tracking-[0.08em] text-[var(--dream-muted)] uppercase">
              Status
              <select
                value={order.status}
                onChange={(event) => {
                  void handleStatusChange(order.id, event.target.value);
                }}
                className="mt-2 w-full rounded-xl border border-[var(--dream-lilac)]/70 bg-white px-3 py-2 text-sm text-[var(--dream-ink)]"
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <ul className="mt-3 space-y-1 text-sm text-[var(--dream-muted)]">
              {order.items?.map((item) => (
                <li key={`${order.id}-${item.slug}`}>
                  {item.name} x {item.quantity}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
