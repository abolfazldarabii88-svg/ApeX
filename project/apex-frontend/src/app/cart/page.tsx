"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Trash2, ArrowRight, LogIn } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useSession } from "@/hooks/useSession";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function CartPage() {
  const { user, loading: sessionLoading } = useSession();
  const { items, removeItem, total, loading } = useCart();

  if (!isSupabaseConfigured) {
    return <div className="mx-auto max-w-4xl px-6 py-28 text-center"><p className="mb-3 text-xs uppercase tracking-[.3em] text-[var(--accent-neon)]">APEX / Demo mode</p><h1>Your next drive starts here.</h1><p className="mt-5 text-sm text-[var(--text-secondary)]">The cart and checkout are intentionally disabled; this concept site does not process real purchases.</p><Link href="/cars" className="mt-8 inline-flex rounded-full bg-[var(--accent-apex)] px-8 py-4 text-sm font-semibold text-white">Explore the machines ↗</Link></div>;
  }

  if (sessionLoading || loading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-12">
        <p className="text-[var(--text-secondary)]">Loading cart…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1>Sign in to view your cart</h1>
        <p className="mt-4 text-[var(--text-secondary)]">
          Your cart is saved to your account after sign in.
        </p>
        <Link
          href="/auth"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--accent-apex)] px-8 py-4 text-sm font-semibold text-white"
        >
          <LogIn size={16} />
          Sign in
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1>Your cart is empty</h1>
        <p className="mt-4 text-[var(--text-secondary)]">
          Browse the catalog to find your next object.
        </p>
        <Link
          href="/products"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--accent-apex)] px-8 py-4 text-sm font-semibold text-white"
        >
          Enter the catalog <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-8">Your cart</h1>
      <div className="space-y-4">
        {items.map((item) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="raised flex items-center gap-6 p-6"
          >
            <div className="aspect-square w-20 shrink-0 rounded-lg bg-[var(--surface)]" />
            <div className="flex-1">
              <p className="font-semibold">{item.product_name}</p>
            <p className="text-sm text-[var(--text-secondary)]">
              ${(item.unit_price ?? 0).toLocaleString()} × {item.quantity}
            </p>
            </div>
            <p className="font-semibold">
              ${((item.unit_price ?? 0) * item.quantity).toLocaleString()}
            </p>
            <button
              onClick={() => removeItem(item.id)}
              className="rounded-full p-2 text-[var(--text-muted)] hover:text-[var(--accent-apex)]"
              aria-label="Remove item"
            >
              <Trash2 size={16} />
            </button>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 raised p-6">
        <div className="flex items-center justify-between text-lg font-semibold">
          <span>Total</span>
          <span>${total.toLocaleString()}</span>
        </div>
        <Link
          href="/checkout"
          className="mt-6 block w-full rounded-full bg-[var(--accent-apex)] py-4 text-center text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-apex-hover)]"
        >
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}