"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { useCart } from "@/hooks/useCart";
import type { Database } from "@/lib/database.types";

type Product = Database["public"]["Tables"]["products"]["Row"];
type Variant = Database["public"]["Tables"]["product_variants"]["Row"];

export function ProductActions({
  product,
  variants,
}: {
  product: Product;
  variants: Variant[];
}) {
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    variants.length > 0 ? variants[0].id : null
  );
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { addItem } = useCart();

  const selectedVariant = variants.find((v) => v.id === selectedVariantId) ?? null;
  const unitPrice = selectedVariant?.price ?? product.base_price;

  const handleAddToCart = async () => {
    setBusy(true);
    setMessage(null);
    const result = await addItem(product.id, selectedVariantId, quantity);
    if (result.ok) setMessage("Added to cart");
    else setMessage(result.error ?? "Could not add to cart");
    setBusy(false);
  };

  const handleWishlist = async () => {
    setBusy(true);
    setMessage(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("Please sign in to save to your wishlist");
      setBusy(false);
      return;
    }
    const { data: wishlist } = await supabase
      .from("wishlists")
      .select("id")
      .eq("user_id", user.id)
      .single();
    if (!wishlist) {
      setMessage("Your wishlist could not be loaded");
      setBusy(false);
      return;
    }
    const wishlistId = (wishlist as { id: string }).id;
    const { error } = await supabase
      .from("wishlist_items")
      .insert({ wishlist_id: wishlistId, product_id: product.id } as never);
    setMessage(error ? "Could not save to wishlist" : "Saved to wishlist");
    setBusy(false);
  };

  return (
    <div>
      {variants.length > 0 && (
        <div className="mt-8">
          <p className="mb-3 text-sm font-semibold">Variant</p>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelectedVariantId(v.id)}
                className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                  selectedVariantId === v.id
                    ? "border-[var(--accent-apex)] text-[var(--accent-apex)]"
                    : "border-[var(--border-subtle)] hover:border-[var(--accent-apex)]"
                }`}
              >
                {v.name} — ${(v.price ?? product.base_price).toLocaleString()}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 flex items-center gap-4">
        <div className="flex items-center rounded-full border border-[var(--border-subtle)]">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="px-4 py-3 text-lg"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="w-8 text-center">{quantity}</span>
          <button
            onClick={() => setQuantity(Math.min(999, quantity + 1))}
            className="px-4 py-3 text-lg"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        <motion.button
          onClick={handleAddToCart}
          disabled={busy}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", bounce: 0, duration: 0.2 }}
          className="flex-1 rounded-full bg-[var(--accent-apex)] py-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-apex-hover)] disabled:opacity-50"
        >
          {busy ? "Adding…" : `Add to cart — $${(unitPrice * quantity).toLocaleString()}`}
        </motion.button>
        <motion.button
          onClick={handleWishlist}
          disabled={busy}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", bounce: 0, duration: 0.2 }}
          className="rounded-full border border-[var(--border-subtle)] px-6 py-4 text-sm font-semibold transition-colors hover:bg-[var(--surface)] disabled:opacity-50"
          aria-label="Save to wishlist"
        >
          ♡
        </motion.button>
      </div>

      {message && (
        <p className="mt-4 text-sm text-[var(--text-secondary)]">{message}</p>
      )}
    </div>
  );
}