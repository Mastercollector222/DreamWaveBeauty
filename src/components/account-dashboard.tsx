"use client";

import Link from "next/link";
import { updateProfile } from "firebase/auth";
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from "firebase/firestore";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { db } from "@/lib/firebase";

type ProfileForm = {
  displayName: string;
  phone: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
};

type OrderItem = {
  slug: string;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
};

type OrderRecord = {
  id: string;
  status: string;
  subtotal: number;
  total: number;
  createdAt?: Timestamp;
  items: OrderItem[];
};

const initialProfile: ProfileForm = {
  displayName: "",
  phone: "",
  addressLine1: "",
  city: "",
  state: "",
  postalCode: "",
};

const formatTimestamp = (createdAt?: Timestamp) => {
  if (!createdAt) {
    return "Just now";
  }

  return createdAt.toDate().toLocaleString();
};

export function AccountDashboard() {
  const { user, signOutUser } = useAuth();
  const [profile, setProfile] = useState<ProfileForm>(initialProfile);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!user) {
      return;
    }

    const userDocRef = doc(db, "users", user.uid);
    const unsubscribeUser = onSnapshot(userDocRef, (snapshot) => {
      const data = snapshot.data() as Partial<ProfileForm> | undefined;
      setProfile({
        displayName: data?.displayName ?? user.displayName ?? "",
        phone: data?.phone ?? "",
        addressLine1: data?.addressLine1 ?? "",
        city: data?.city ?? "",
        state: data?.state ?? "",
        postalCode: data?.postalCode ?? "",
      });
    });

    const ordersQuery = query(
      collection(db, "orders"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc"),
      limit(20),
    );

    const unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
      setOrdersLoading(false);
      setOrders(
        snapshot.docs.map((orderDoc) => {
          const data = orderDoc.data() as Omit<OrderRecord, "id">;
          return {
            id: orderDoc.id,
            ...data,
          };
        }),
      );
    });

    const adminDocRef = doc(db, "admins", user.uid);
    const unsubscribeAdmin = onSnapshot(adminDocRef, (snapshot) => {
      setIsAdmin(snapshot.exists());
    });

    return () => {
      unsubscribeUser();
      unsubscribeOrders();
      unsubscribeAdmin();
    };
  }, [user]);

  if (!user) {
    return null;
  }

  const handleProfileSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingProfile(true);
    setProfileMessage(null);

    try {
      const trimmedName = profile.displayName.trim();
      await updateProfile(user, { displayName: trimmedName || null });

      await setDoc(
        doc(db, "users", user.uid),
        {
          uid: user.uid,
          email: user.email ?? null,
          displayName: trimmedName || null,
          phone: profile.phone.trim() || null,
          addressLine1: profile.addressLine1.trim() || null,
          city: profile.city.trim() || null,
          state: profile.state.trim() || null,
          postalCode: profile.postalCode.trim() || null,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      setProfileMessage("Profile updated.");
    } catch {
      setProfileMessage("Could not save profile right now.");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
      <section className="rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-10">
        <p className="text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
          Signed in
        </p>
        <h2 className="mt-2 font-display text-3xl text-[var(--dream-ink)] sm:text-4xl">
          Welcome{user.displayName ? `, ${user.displayName}` : ""}
        </h2>
        <p className="mt-2 text-sm text-[var(--dream-muted)]">{user.email}</p>

        <form onSubmit={handleProfileSave} className="mt-6 space-y-3">
          <label className="block text-sm text-[var(--dream-ink)]">
            Name
            <input
              value={profile.displayName}
              onChange={(event) =>
                setProfile((previous) => ({ ...previous, displayName: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-[var(--dream-lilac)]/80 bg-white px-4 py-3 text-sm text-[var(--dream-ink)] outline-none transition focus:border-[var(--dream-gold)]"
              autoComplete="name"
            />
          </label>

          <label className="block text-sm text-[var(--dream-ink)]">
            Phone
            <input
              value={profile.phone}
              onChange={(event) =>
                setProfile((previous) => ({ ...previous, phone: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-[var(--dream-lilac)]/80 bg-white px-4 py-3 text-sm text-[var(--dream-ink)] outline-none transition focus:border-[var(--dream-gold)]"
              autoComplete="tel"
            />
          </label>

          <label className="block text-sm text-[var(--dream-ink)]">
            Address
            <input
              value={profile.addressLine1}
              onChange={(event) =>
                setProfile((previous) => ({ ...previous, addressLine1: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-[var(--dream-lilac)]/80 bg-white px-4 py-3 text-sm text-[var(--dream-ink)] outline-none transition focus:border-[var(--dream-gold)]"
              autoComplete="address-line1"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-sm text-[var(--dream-ink)]">
              City
              <input
                value={profile.city}
                onChange={(event) =>
                  setProfile((previous) => ({ ...previous, city: event.target.value }))
                }
                className="mt-2 w-full rounded-2xl border border-[var(--dream-lilac)]/80 bg-white px-4 py-3 text-sm text-[var(--dream-ink)] outline-none transition focus:border-[var(--dream-gold)]"
                autoComplete="address-level2"
              />
            </label>
            <label className="block text-sm text-[var(--dream-ink)]">
              State
              <input
                value={profile.state}
                onChange={(event) =>
                  setProfile((previous) => ({ ...previous, state: event.target.value }))
                }
                className="mt-2 w-full rounded-2xl border border-[var(--dream-lilac)]/80 bg-white px-4 py-3 text-sm text-[var(--dream-ink)] outline-none transition focus:border-[var(--dream-gold)]"
                autoComplete="address-level1"
              />
            </label>
            <label className="block text-sm text-[var(--dream-ink)]">
              ZIP
              <input
                value={profile.postalCode}
                onChange={(event) =>
                  setProfile((previous) => ({ ...previous, postalCode: event.target.value }))
                }
                className="mt-2 w-full rounded-2xl border border-[var(--dream-lilac)]/80 bg-white px-4 py-3 text-sm text-[var(--dream-ink)] outline-none transition focus:border-[var(--dream-gold)]"
                autoComplete="postal-code"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="mt-2 w-full rounded-full bg-[var(--dream-ink)] px-5 py-3 text-sm font-semibold tracking-[0.08em] text-white uppercase disabled:opacity-70"
          >
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>
        </form>

        {profileMessage ? <p className="mt-3 text-sm text-[var(--dream-ink)]">{profileMessage}</p> : null}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {isAdmin ? (
            <Link
              href="/admin"
              className="rounded-full border border-[var(--dream-lilac)] px-4 py-2 text-xs font-semibold tracking-[0.08em] text-[var(--dream-ink)] uppercase"
            >
              Admin Panel
            </Link>
          ) : null}
          <button
            onClick={() => {
              void signOutUser();
            }}
            className="rounded-full border border-[var(--dream-lilac)] px-4 py-2 text-xs font-semibold tracking-[0.08em] text-[var(--dream-ink)] uppercase"
          >
            Sign Out
          </button>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-10">
        <h3 className="font-display text-3xl text-[var(--dream-ink)]">My Orders</h3>
        {ordersLoading ? <p className="mt-4 text-sm text-[var(--dream-muted)]">Loading orders...</p> : null}
        {!ordersLoading && orders.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--dream-muted)]">No orders yet. Your next checkout will appear here.</p>
        ) : null}
        <div className="mt-4 space-y-3">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-[var(--dream-lilac)]/50 bg-white/85 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold tracking-[0.08em] text-[var(--dream-muted)] uppercase">
                  {order.id}
                </p>
                <p className="text-xs text-[var(--dream-muted)]">{formatTimestamp(order.createdAt)}</p>
              </div>
              <p className="mt-2 text-sm text-[var(--dream-ink)]">
                Status: <span className="font-semibold capitalize">{order.status}</span>
              </p>
              <p className="text-sm text-[var(--dream-ink)]">Total: ${Number(order.total ?? order.subtotal ?? 0).toFixed(2)}</p>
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
    </div>
  );
}
