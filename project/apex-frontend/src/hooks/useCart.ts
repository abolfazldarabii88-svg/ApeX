"use client";

import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

type CartItem = Database["public"]["Tables"]["cart_items"]["Row"] & {
  product_name?: string;
  unit_price?: number;
};

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    let cancelled = false;
    if (!isSupabaseConfigured) return () => { cancelled = true; };
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      const { data: cart } = await supabase
        .from("carts")
        .select("id")
        .eq("user_id", user.id)
        .single();
      if (!cart) {
        setLoading(false);
        return;
      }
      const cartId = (cart as { id: string }).id;
      const { data: cartItems } = await supabase
        .from("cart_items")
        .select("*, products(name, base_price)")
        .eq("cart_id", cartId);
      const typedCartItems = (cartItems ?? []) as Record<string, unknown>[];
      if (!cancelled && typedCartItems.length > 0) {
        setItems(
          typedCartItems.map((ci) => ({
            ...(ci as CartItem),
            product_name: (ci.products as { name?: string })?.name ?? "Unknown",
            unit_price: (ci.products as { base_price?: number })?.base_price ?? 0,
          }))
        );
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const addItem = async (productId: string, variantId: string | null, quantity: number) => {
    if (!isSupabaseConfigured) return { ok: false, error: "Cart actions are disabled in this visual demo" } as const;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { ok: false, error: "Please sign in to add items to your cart" } as const;
    }
    const { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single();
    if (!cart) {
      return { ok: false, error: "No cart found for your account" } as const;
    }
    const cartId = (cart as { id: string }).id;
    let query = supabase
      .from("cart_items")
      .select("id")
      .eq("cart_id", cartId)
      .eq("product_id", productId);
    if (variantId) query = query.eq("variant_id", variantId);
    const { data: existing } = await query.maybeSingle();
    const existingRow = (existing ?? {}) as { id?: string; quantity?: number };
    if (existingRow.id) {
      await supabase
        .from("cart_items")
        .update({ quantity: (existingRow.quantity ?? 0) + quantity } as never)
        .eq("id", existingRow.id);
    } else {
      await supabase
        .from("cart_items")
        .insert({ cart_id: cartId, product_id: productId, variant_id: variantId, quantity } as never);
    }
    const { data: refreshed } = await supabase
      .from("cart_items")
      .select("*, products(name, base_price)")
      .eq("cart_id", cartId);
    setItems(
      ((refreshed ?? []) as Record<string, unknown>[]).map((ci) => ({
        ...(ci as CartItem),
        product_name: (ci.products as { name?: string })?.name ?? "Unknown",
        unit_price: (ci.products as { base_price?: number })?.base_price ?? 0,
      }))
    );
    return { ok: true } as const;
  };

  const removeItem = async (id: string) => {
    await supabase.from("cart_items").delete().eq("id", id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setItems([]);
      return;
    }
    const { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single();
    if (!cart) {
      setItems([]);
      return;
    }
    await supabase
      .from("cart_items")
      .delete()
      .eq("cart_id", (cart as { id: string }).id);
    setItems([]);
  };

  const total = items.reduce(
    (sum, item) => sum + (item.unit_price ?? 0) * item.quantity,
    0
  );

  return { items, addItem, removeItem, clearCart, total, loading };
}