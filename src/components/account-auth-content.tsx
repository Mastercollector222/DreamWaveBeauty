"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AccountDashboard } from "@/components/account-dashboard";
import { useAuth } from "@/components/auth-provider";

type AuthMode = "sign-in" | "sign-up";

const getErrorMessage = (error: unknown) => {
  if (!(error instanceof Error)) {
    return "Something went wrong. Please try again.";
  }

  if (error.message.includes("auth/invalid-email")) {
    return "Please enter a valid email address.";
  }

  if (error.message.includes("auth/user-not-found")) {
    return "No account found with that email.";
  }

  if (error.message.includes("auth/wrong-password")) {
    return "Incorrect password. Please try again.";
  }

  if (error.message.includes("auth/invalid-credential")) {
    return "Your email or password is incorrect.";
  }

  if (error.message.includes("auth/email-already-in-use")) {
    return "This email is already in use. Try signing in instead.";
  }

  if (error.message.includes("auth/weak-password")) {
    return "Password should be at least 6 characters.";
  }

  return "We couldn't complete that request. Please try again.";
};

export function AccountAuthContent() {
  const { user, loading, signInWithEmail, signInWithGoogle, signOutUser, signUpWithEmail } = useAuth();
  const [mode, setMode] = useState<AuthMode>("sign-up");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const title = useMemo(
    () => (mode === "sign-up" ? "Create your account" : "Sign in to your account"),
    [mode],
  );

  const clearMessages = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleEmailAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();
    setIsSubmitting(true);

    try {
      if (mode === "sign-up") {
        await signUpWithEmail(email.trim(), password, displayName.trim() || undefined);
        setSuccessMessage("Your account is ready. You are now signed in.");
      } else {
        await signInWithEmail(email.trim(), password);
        setSuccessMessage("Welcome back. You are signed in.");
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    clearMessages();
    setIsSubmitting(true);

    try {
      await signInWithGoogle();
      setSuccessMessage("Signed in with Google.");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-10">
        <p className="text-sm text-[var(--dream-muted)]">Loading your account...</p>
      </section>
    );
  }

  if (user) {
    return <AccountDashboard />;
  }

  return (
    <section className="rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-10">
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => {
            clearMessages();
            setMode("sign-up");
          }}
          className={`rounded-full px-4 py-2 text-xs font-semibold tracking-[0.1em] uppercase ${
            mode === "sign-up"
              ? "bg-[var(--dream-ink)] text-white"
              : "border border-[var(--dream-lilac)] text-[var(--dream-ink)]"
          }`}
          type="button"
        >
          Create account
        </button>
        <button
          onClick={() => {
            clearMessages();
            setMode("sign-in");
          }}
          className={`rounded-full px-4 py-2 text-xs font-semibold tracking-[0.1em] uppercase ${
            mode === "sign-in"
              ? "bg-[var(--dream-ink)] text-white"
              : "border border-[var(--dream-lilac)] text-[var(--dream-ink)]"
          }`}
          type="button"
        >
          Sign in
        </button>
      </div>

      <h2 className="mt-6 font-display text-3xl text-[var(--dream-ink)] sm:text-4xl">{title}</h2>

      <form onSubmit={handleEmailAuth} className="mt-6 space-y-4">
        {mode === "sign-up" ? (
          <label className="block text-sm text-[var(--dream-ink)]">
            Name
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-[var(--dream-lilac)]/80 bg-white px-4 py-3 text-sm text-[var(--dream-ink)] outline-none ring-0 transition focus:border-[var(--dream-gold)]"
              placeholder="Your name"
              autoComplete="name"
            />
          </label>
        ) : null}

        <label className="block text-sm text-[var(--dream-ink)]">
          Email
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            className="mt-2 w-full rounded-2xl border border-[var(--dream-lilac)]/80 bg-white px-4 py-3 text-sm text-[var(--dream-ink)] outline-none ring-0 transition focus:border-[var(--dream-gold)]"
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>

        <label className="block text-sm text-[var(--dream-ink)]">
          Password
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            className="mt-2 w-full rounded-2xl border border-[var(--dream-lilac)]/80 bg-white px-4 py-3 text-sm text-[var(--dream-ink)] outline-none ring-0 transition focus:border-[var(--dream-gold)]"
            placeholder="Enter your password"
            autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
            required
          />
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-[var(--dream-ink)] px-5 py-3 text-sm font-semibold tracking-[0.1em] text-white uppercase disabled:opacity-70"
        >
          {isSubmitting ? "Please wait..." : mode === "sign-up" ? "Create Account" : "Sign In"}
        </button>
      </form>

      <button
        type="button"
        onClick={() => {
          void handleGoogleSignIn();
        }}
        disabled={isSubmitting}
        className="mt-3 w-full rounded-full border border-[var(--dream-lilac)] px-5 py-3 text-sm font-semibold tracking-[0.1em] text-[var(--dream-ink)] uppercase disabled:opacity-70"
      >
        Continue with Google
      </button>

      {errorMessage ? <p className="mt-4 text-sm text-rose-600">{errorMessage}</p> : null}
      {successMessage ? <p className="mt-4 text-sm text-emerald-700">{successMessage}</p> : null}
    </section>
  );
}
