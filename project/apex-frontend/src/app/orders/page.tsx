"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

type OrderRow = {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  total: number;
  created_at: string;
  shipping_address: Record<string, unknown>;
};

type OrderItemRow = {
  order_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Array<OrderRow & { items: OrderItemRow[] }>>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!isSupabaseConfigured) { setMessage("Order history is disabled in this visual demo; no real purchases are processed."); setLoading(false); return; }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setMessage("Sign in to view your orders");
        setLoading(false);
        return;
      }
      const { data: rows } = await supabase
        .from("orders")
        .select("id, order_number, status, payment_status, total, created_at, shipping_address")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      const orderRows = (rows ?? []) as OrderRow[];
      if (orderRows.length === 0) {
        setOrders([]);
        setLoading(false);
        return;
      }
      const ids = orderRows.map((o) => o.id);
      const { data: items } = await supabase
        .from("order_items")
        .select("order_id, product_name, unit_price, quantity")
        .in("order_id", ids);
      const itemRows = (items ?? []) as OrderItemRow[];
      const grouped = new Map<string, OrderItemRow[]>();
      for (const item of itemRows) {
        const list = grouped.get(item.order_id) ?? [];
        list.push(item);
        grouped.set(item.order_id, list);
      }
      setOrders(orderRows.map((order) => ({ ...order, items: grouped.get(order.id) ?? [] })));
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="mx-auto max-w-5xl px-6 py-12">Loading…</div>;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="mb-2">Orders</h1>
      {message && <p className="mb-6 text-[var(--text-secondary)]">{message}</p>}
      {orders.length === 0 ? (
        <p className="py-12 text-[var(--text-secondary)]">
          No orders yet. When you check out, your order history will appear here.
        </p>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="raised p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-[var(--text-secondary)]">{order.order_number}</p>
                  <h2 className="mt-1 text-xl">{new Date(order.created_at).toLocaleDateString()}</h2>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold">${order.total.toLocaleString()}</p>
                  <p className="text-sm text-[var(--text-secondary)]">{order.status}</p>
                  <p className="text-sm text-[var(--text-secondary)]">{order.payment_status}</p>
                </div>
              </div>
              <ul className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-4">
                {order.items.map((item, i) => (
                  <li key={i} className="flex justify-between text-sm">
                    <span>
                      {item.product_name} × {item.quantity}
                    </span>
                    <span>${(item.unit_price * item.quantity).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      <div className="mt-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-apex)] px-6 py-3 text-sm font-semibold text-white"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}