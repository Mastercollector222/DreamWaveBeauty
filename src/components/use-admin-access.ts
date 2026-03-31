"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { db } from "@/lib/firebase";

export function useAdminAccess() {
  const { user, loading } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      setCheckingAdmin(false);
      return;
    }

    const unsubscribe = onSnapshot(doc(db, "admins", user.uid), (snapshot) => {
      setIsAdmin(snapshot.exists());
      setCheckingAdmin(false);
    });

    return () => unsubscribe();
  }, [user]);

  return { user, loading, isAdmin, checkingAdmin };
}
