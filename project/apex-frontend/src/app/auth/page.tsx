"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { useSession } from "@/hooks/useSession";

type Mode = "signin" | "signup" | "reset";

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { user, loading: sessionLoading } = useSession();

  const handleSignOut = async () => {
    setBusy(true);
    setError(null);
    setMessage(null);
    const { error } = await supabase.auth.signOut();
    if (error) setError(error.message);
    else {
      setMode("signin");
      setEmail("");
      setPassword("");
      setFullName("");
    }
    setBusy(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setError(error.message);
        else setMessage("Signed in");
      } else if (mode === "signup") {
        const { error, data } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) setError(error.message);
        else
          setMessage(
            data.session ? "Signed in" : "Check your email to confirm your account"
          );
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) setError(error.message);
        else setMessage("Reset link sent if the account exists");
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  if (sessionLoading) {
    return <div className="mx-auto max-w-md px-6 py-24 text-[var(--text-secondary)]">Checking account…</div>;
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-6 px-6 py-28">
        <p className="text-xs uppercase tracking-[.3em] text-[var(--accent-neon)]">APEX / Guest mode</p>
        <h1 className="text-6xl">No account<br/>needed.</h1>
        <p className="max-w-lg text-sm leading-7 text-[var(--text-secondary)]">This is a portfolio demo. Customer accounts, real checkout and payment processing are intentionally disabled; explore the concept cars and their detail pages without signing in.</p>
        <div className="flex flex-wrap gap-3"><Link href="/cars" className="rounded-full bg-[var(--accent-apex)] px-7 py-4 text-sm font-bold text-white">Explore machines ↗</Link><Link href="/admin" className="rounded-full border border-white/15 px-7 py-4 text-sm font-semibold">Admin control room</Link></div>
      </div>
    );
  }

  if (user) {
    return (
      <div className="mx-auto flex max-w-md flex-col gap-6 px-6 py-24">
        <p className="text-sm font-medium text-[var(--accent-apex)]">Account</p>
        <h1 className="text-4xl">Welcome back</h1>
        <div className="raised flex flex-col gap-4 p-6">
          <p className="text-sm text-[var(--text-secondary)]">Signed in as</p>
          <p className="text-lg font-semibold">{user.email}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/cart" className="rounded-full border border-[var(--border-subtle)] px-5 py-3 text-sm font-semibold">
              Cart
            </Link>
            <Link href="/orders" className="rounded-full border border-[var(--border-subtle)] px-5 py-3 text-sm font-semibold">
              Orders
            </Link>
            <Link href="/wishlist" className="rounded-full border border-[var(--border-subtle)] px-5 py-3 text-sm font-semibold">
              Wishlist
            </Link>
          </div>
          <button
            onClick={handleSignOut}
            disabled={busy}
            className="rounded-full bg-[var(--accent-apex)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? "Signing out…" : "Sign out"}
          </button>
        </div>
        <Link href="/products" className="text-center text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          Continue browsing
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-6 py-24">
      <p className="text-sm font-medium text-[var(--accent-apex)]">Account</p>
      <h1 className="text-4xl">
        {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Reset password"}
      </h1>

      <div className="flex gap-2">
        {(["signin", "signup", "reset"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-full px-4 py-2 text-sm transition-colors ${
              mode === m
                ? "bg-[var(--accent-apex)] text-white"
                : "border border-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            {m === "signin" ? "Sign in" : m === "signup" ? "Sign up" : "Reset"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="raised flex flex-col gap-4 p-6">
        {mode === "signup" && (
          <label className="block">
            <span className="mb-1 block text-sm">Full name</span>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-4 py-3"
            />
          </label>
        )}
        <label className="block">
          <span className="mb-1 block text-sm">Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-4 py-3"
          />
        </label>
        {mode !== "reset" && (
          <label className="block">
            <span className="mb-1 block text-sm">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-4 py-3"
            />
          </label>
        )}
        {error && <p className="text-sm text-red-400">{error}</p>}
        {message && <p className="text-sm text-[var(--text-secondary)]">{message}</p>}
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-[var(--accent-apex)] py-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Working…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Sign up" : "Send reset link"}
        </button>
      </form>

      <p className="text-center text-sm text-[var(--text-secondary)]">
        <Link href="/products" className="hover:text-[var(--text-primary)]">
          Continue browsing
        </Link>
      </p>
    </div>
  );
}