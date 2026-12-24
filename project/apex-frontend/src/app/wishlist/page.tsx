"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

type WishlistProduct = {
  id: string;
  name: string;
  slug: string;
  base_price: number;
  image_url: string | null;
};

export default function WishlistPage() {
  const [products, setProducts] = useState<WishlistProduct[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isSupabaseConfigured) { setProducts([]); setMessage("Wishlist is a store feature and is disabled in this visual demo."); setLoading(false); return; }
      setLoading(true);
      setMessage(null);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (!cancelled) {
          setProducts([]);
          setMessage("Sign in to view your wishlist");
          setLoading(false);
        }
        return;
      }
      const { data: wishlist } = await supabase
        .from("wishlists")
        .select("id")
        .eq("user_id", user.id)
        .single();
      if (!wishlist) {
        if (!cancelled) {
          setProducts([]);
          setMessage("Your wishlist is empty");
          setLoading(false);
        }
        return;
      }
      const wishlistId = (wishlist as { id: string }).id;
      const { data: wishlistItems } = await supabase
        .from("wishlist_items")
        .select("product_id, products(id, name, slug, base_price, image_url)")
        .eq("wishlist_id", wishlistId);
      const rows = ((wishlistItems ?? []) as Record<string, unknown>[]).map((row) => {
        const product = (row.products as WishlistProduct | null) ?? null;
        return product
          ? { id: product.id, name: product.name, slug: product.slug, base_price: product.base_price, image_url: product.image_url }
          : null;
      }).filter((p): p is WishlistProduct => p !== null);
      if (!cancelled) {
        setProducts(rows);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const remove = async (productId: string) => {
    if (!isSupabaseConfigured) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Sign in to manage your wishlist");
      return;
    }
    const { data: wishlist } = await supabase
      .from("wishlists")
      .select("id")
      .eq("user_id", user.id)
      .single();
    if (!wishlist) return;
    const wishlistId = (wishlist as { id: string }).id;
    await supabase
      .from("wishlist_items")
      .delete()
      .eq("wishlist_id", wishlistId)
      .eq("product_id", productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  if (loading) return <div className="mx-auto max-w-7xl px-6 py-12">Loading…</div>;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="mb-2">Wishlist</h1>
      {message && <p className="mb-6 text-[var(--text-secondary)]">{message}</p>}
      {products.length === 0 ? (
        <p className="py-12 text-[var(--text-secondary)]">
          Nothing saved yet. Add pieces you love from the catalog.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div key={p.id} className="raised p-6">
              <Link href={`/products/${p.slug}`} className="block">
                <h2 className="mb-2 text-lg font-semibold">{p.name}</h2>
                <p className="text-[var(--text-secondary)]">${p.base_price.toLocaleString()}</p>
              </Link>
              <button
                onClick={() => remove(p.id)}
                className="mt-4 text-sm text-[var(--text-secondary)] underline-offset-4 hover:text-[var(--accent-apex)] hover:underline"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="mt-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-6 py-3 text-sm font-semibold"
        >
          Browse catalog
        </Link>
      </div>
    </div>
  );
}