"use client";

import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { useEffect, useMemo } from "react";
import { db } from "@/lib/firebase";

const STORAGE_KEY = "dreamwave-visitor-session-id";
const STARTED_AT_KEY = "dreamwave-visitor-started-at";

type VisitorContext = {
  country: string | null;
  region: string | null;
  city: string | null;
  ipAddress: string | null;
};

const getOrCreateSessionId = () => {
  const existing = window.localStorage.getItem(STORAGE_KEY);
  if (existing) {
    return existing;
  }

  const generated = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  window.localStorage.setItem(STORAGE_KEY, generated);
  return generated;
};

const getOrCreateSessionStartedAtMs = () => {
  const existing = window.localStorage.getItem(STARTED_AT_KEY);
  if (existing) {
    const parsed = Number(existing);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }

  const created = Date.now();
  window.localStorage.setItem(STARTED_AT_KEY, String(created));
  return created;
};

export function VisitorTracker() {
  const sessionId = useMemo(() => {
    if (typeof window === "undefined") {
      return null;
    }

    return getOrCreateSessionId();
  }, []);

  const sessionStartedAtMs = useMemo(() => {
    if (typeof window === "undefined") {
      return null;
    }

    return getOrCreateSessionStartedAtMs();
  }, []);

  useEffect(() => {
    if (!sessionId || !sessionStartedAtMs) {
      return;
    }

    const sessionRef = doc(db, "visitorSessions", sessionId);
    let visitorContext: VisitorContext | null = null;

    const fetchVisitorContext = async () => {
      try {
        const response = await fetch("/api/visitor-context", { cache: "no-store" });
        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as VisitorContext;
        visitorContext = {
          country: data.country ?? null,
          region: data.region ?? null,
          city: data.city ?? null,
          ipAddress: data.ipAddress ?? null,
        };
      } catch {
      }
    };

    const ping = async () => {
      const currentPath = window.location.pathname;
      const hasVisitedCart = currentPath.startsWith("/cart");
      const hasReachedCheckoutSuccess = currentPath.startsWith("/checkout/success");

      await setDoc(
        sessionRef,
        {
          sessionId,
          isActive: true,
          userAgent: navigator.userAgent,
          path: currentPath,
          pageUrl: window.location.href,
          language: navigator.language,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          sessionStartedAtMs,
          hasVisitedCart: hasVisitedCart ? true : undefined,
          hasReachedCheckoutSuccess: hasReachedCheckoutSuccess ? true : undefined,
          lastCartIntentAtMs: hasVisitedCart ? Date.now() : undefined,
          lastCheckoutSuccessAtMs: hasReachedCheckoutSuccess ? Date.now() : undefined,
          country: visitorContext?.country ?? null,
          region: visitorContext?.region ?? null,
          city: visitorContext?.city ?? null,
          ipAddress: visitorContext?.ipAddress ?? null,
          lastSeen: serverTimestamp(),
          lastSeenAtMs: Date.now(),
        },
        { merge: true },
      );
    };

    void (async () => {
      await fetchVisitorContext();
      await ping();
    })();

    const interval = window.setInterval(() => {
      void ping();
    }, 30000);

    return () => {
      window.clearInterval(interval);
    };
  }, [sessionId, sessionStartedAtMs]);

  return null;
}
