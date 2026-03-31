"use client";

import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  type Timestamp,
} from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { useAdminAccess } from "@/components/use-admin-access";
import { db } from "@/lib/firebase";

type VisitorSession = {
  id: string;
  sessionId?: string;
  path?: string;
  pageUrl?: string;
  country?: string | null;
  region?: string | null;
  city?: string | null;
  ipAddress?: string | null;
  language?: string | null;
  timezone?: string | null;
  userAgent?: string | null;
  sessionStartedAtMs?: number;
  lastSeenAtMs?: number;
  lastSeen?: Timestamp;
};

const activeWindowMs = 5 * 60 * 1000;

const formatRelative = (value?: number) => {
  if (!value) {
    return "Unknown";
  }

  const delta = Date.now() - value;
  if (delta < 60_000) {
    return "Just now";
  }

  const minutes = Math.floor(delta / 60_000);
  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
};

const formatDuration = (startedAtMs?: number) => {
  if (!startedAtMs) {
    return "Unknown";
  }

  const durationMs = Date.now() - startedAtMs;
  if (durationMs < 60_000) {
    return "<1m";
  }

  const totalMinutes = Math.floor(durationMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
};

const formatLocation = (session: VisitorSession) => {
  const values = [session.city, session.region, session.country].filter(
    (value): value is string => typeof value === "string" && value.trim().length > 0,
  );

  return values.length > 0 ? values.join(", ") : "Unknown";
};

const truncateIp = (ipAddress?: string | null) => {
  if (!ipAddress) {
    return "Unknown";
  }

  if (ipAddress.includes(".")) {
    const parts = ipAddress.split(".");
    return `${parts[0]}.${parts[1]}.x.x`;
  }

  return `${ipAddress.slice(0, 7)}...`;
};

export function AdminVisitorsContent() {
  const { user, loading, isAdmin, checkingAdmin } = useAdminAccess();
  const [sessions, setSessions] = useState<VisitorSession[]>([]);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 30_000);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setSessions([]);
      return;
    }

    const sessionsQuery = query(
      collection(db, "visitorSessions"),
      orderBy("lastSeenAtMs", "desc"),
      limit(500),
    );

    const unsubscribe = onSnapshot(sessionsQuery, (snapshot) => {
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

    return () => unsubscribe();
  }, [isAdmin]);

  const activeSessions = useMemo(
    () =>
      sessions.filter(
        (session) => (session.lastSeenAtMs ?? 0) >= now - activeWindowMs,
      ),
    [now, sessions],
  );

  const topCountries = useMemo(() => {
    const counts = new Map<string, number>();

    for (const session of activeSessions) {
      const country = session.country?.trim() || "Unknown";
      counts.set(country, (counts.get(country) ?? 0) + 1);
    }

    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [activeSessions]);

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
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/80 p-5">
          <p className="text-xs tracking-[0.1em] text-[var(--dream-muted)] uppercase">Active Visitors</p>
          <p className="mt-2 font-display text-4xl text-[var(--dream-ink)]">{activeSessions.length}</p>
        </article>
        <article className="rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/80 p-5">
          <p className="text-xs tracking-[0.1em] text-[var(--dream-muted)] uppercase">Tracked Sessions</p>
          <p className="mt-2 font-display text-4xl text-[var(--dream-ink)]">{sessions.length}</p>
        </article>
        <article className="rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/80 p-5">
          <p className="text-xs tracking-[0.1em] text-[var(--dream-muted)] uppercase">Countries Live</p>
          <p className="mt-2 font-display text-4xl text-[var(--dream-ink)]">{topCountries.length}</p>
        </article>
        <article className="rounded-2xl border border-[var(--dream-lilac)]/45 bg-white/80 p-5">
          <p className="text-xs tracking-[0.1em] text-[var(--dream-muted)] uppercase">Active Window</p>
          <p className="mt-2 font-display text-4xl text-[var(--dream-ink)]">5m</p>
        </article>
      </section>

      <section className="rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-10">
        <h2 className="font-display text-3xl text-[var(--dream-ink)]">Top Active Countries</h2>
        {topCountries.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--dream-muted)]">No active sessions yet.</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topCountries.map(([country, count]) => (
              <article
                key={country}
                className="rounded-xl border border-[var(--dream-lilac)]/45 bg-white/85 p-4"
              >
                <p className="text-sm font-semibold text-[var(--dream-ink)]">{country}</p>
                <p className="text-xs text-[var(--dream-muted)]">{count} active visitor{count === 1 ? "" : "s"}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-10">
        <h2 className="font-display text-3xl text-[var(--dream-ink)]">Live Visitor Sessions</h2>
        <p className="mt-3 text-sm text-[var(--dream-muted)]">
          Live presence is approximated from heartbeat pings in the last 5 minutes.
        </p>

        <div className="mt-6 space-y-3">
          {activeSessions.length === 0 ? (
            <p className="text-sm text-[var(--dream-muted)]">No active visitors in the current window.</p>
          ) : (
            activeSessions.map((session) => (
              <article
                key={session.id}
                className="rounded-xl border border-[var(--dream-lilac)]/45 bg-white/85 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold tracking-[0.08em] text-[var(--dream-muted)] uppercase">
                    {session.sessionId ?? session.id}
                  </p>
                  <p className="text-xs text-[var(--dream-muted)]">
                    Last seen {formatRelative(session.lastSeenAtMs)}
                  </p>
                </div>
                <p className="mt-2 text-sm text-[var(--dream-ink)]">Location: {formatLocation(session)}</p>
                <div className="mt-1 grid gap-1 text-xs text-[var(--dream-muted)] sm:grid-cols-2">
                  <p>Path: {session.path ?? "Unknown"}</p>
                  <p>Duration: {formatDuration(session.sessionStartedAtMs)}</p>
                  <p>Language: {session.language ?? "Unknown"}</p>
                  <p>Time Zone: {session.timezone ?? "Unknown"}</p>
                  <p>IP: {truncateIp(session.ipAddress)}</p>
                  <p className="truncate">User Agent: {session.userAgent ?? "Unknown"}</p>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
