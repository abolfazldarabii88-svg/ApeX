"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { useCart } from "@/hooks/useCart";
import { useSession } from "@/hooks/useSession";

type Order = {
  id: string;
  order_number: string;
  total: number;
  status: string;
};

export default function CheckoutPage() {
  const { user, loading: sessionLoading } = useSession();
  const { items, total, loading, clearCart } = useCart();
  const [submitted, setSubmitted] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [couponCode, setCouponCode] = useState("");

  if (sessionLoading || loading) {
    return <div className="mx-auto max-w-7xl px-6 py-12">Loading…</div>;
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24 text-center">
        <p className="mb-3 text-xs uppercase tracking-[.3em] text-[var(--accent-neon)]">Demo mode</p>
        <h1>Checkout is a visual preview.</h1>
        <p className="mt-4 text-[var(--text-secondary)]">This APEX portfolio does not process orders or payments.</p>
        <Link href="/cars" className="mt-8 inline-flex rounded-full bg-[var(--accent-apex)] px-8 py-4 text-sm font-semibold text-white">Return to the machines</Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1>Sign in to check out</h1>
        <p className="mt-4 text-[var(--text-secondary)]">
          Your cart and shipping details are tied to your account.
        </p>
        <Link
          href="/auth"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--accent-apex)] px-8 py-4 text-sm font-semibold text-white"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const address = {
      recipient_name: String(form.get("recipient_name") ?? ""),
      line1: String(form.get("line1") ?? ""),
      city: String(form.get("city") ?? ""),
      postal_code: String(form.get("postal_code") ?? ""),
      country_code: String(form.get("country_code") ?? "US"),
    };
    if (!address.recipient_name.trim() || !address.line1.trim() || !address.city.trim() || !address.postal_code.trim()) {
      setError("Please complete all shipping fields");
      setBusy(false);
      return;
    }
    const { data, error: rpcError } = await supabase.functions.invoke("create-order", {
      body: {
        shipping_address: address,
        items: items.map((i) => ({
          product_id: i.product_id,
          variant_id: i.variant_id ?? undefined,
          quantity: i.quantity,
        })),
        coupon_code: couponCode || null,
      },
    });
    if (rpcError) {
      setError(rpcError.message ?? "Could not create order");
      setBusy(false);
      return;
    }
    const order = (data as { order: Order })?.order;
    if (order) {
      setSubmitted(order);
      await clearCart();
      setBusy(false);
    } else {
      setError("Could not create order");
      setBusy(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24 text-center">
        <p className="mb-2 text-sm font-medium text-[var(--accent-apex)]">Order confirmed</p>
        <h1>{submitted.order_number}</h1>
        <p className="mt-4 text-[var(--text-secondary)]">
          Total: ${submitted.total.toLocaleString()}
        </p>
        <Link
          href="/orders"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-apex)]"
        >
          View order history
        </Link>
        <Link
          href="/products"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--accent-apex)] px-8 py-4 text-sm font-semibold text-white"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  if (loading) return <div className="mx-auto max-w-7xl px-6 py-12">Loading…</div>;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1>Your cart is empty</h1>
        <Link
          href="/products"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--accent-apex)] px-8 py-4 text-sm font-semibold text-white"
        >
          Enter the catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="mb-8">Checkout</h1>
      <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
        <div>
          <form onSubmit={handleCheckout}>
            <h2 className="mb-4 text-xl">Shipping address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm">Recipient name</span>
                <input
                  name="recipient_name"
                  required
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm">Country code</span>
                <input
                  name="country_code"
                  defaultValue="US"
                  maxLength={2}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3 uppercase"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1 block text-sm">Address</span>
                <input
                  name="line1"
                  required
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm">City</span>
                <input
                  name="city"
                  required
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm">Postal code</span>
                <input
                  name="postal_code"
                  required
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3"
                />
              </label>
            </div>

            <div className="mt-6">
              <label className="block">
                <span className="mb-1 block text-sm">Coupon code (optional)</span>
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="APEXWELCOME"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-3"
                />
              </label>
            </div>

            {error && <p className="mt-4 text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="mt-8 w-full rounded-full bg-[var(--accent-apex)] py-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-apex-hover)] disabled:opacity-50"
            >
              {busy ? "Processing…" : `Pay $${(total).toLocaleString()}`}
            </button>
          </form>
        </div>

        <div className="raised p-6">
          <h2 className="mb-4 text-xl">Order summary</h2>
          <ul className="space-y-3">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between text-sm">
                <span>
                  {i.product_name} × {i.quantity}
                </span>
                <span>${((i.unit_price ?? 0) * i.quantity).toLocaleString()}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-[var(--border-subtle)] pt-4 font-semibold">
            <span>Subtotal</span>
            <span>${total.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}