"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type AnalyticsData = {
  revenue?: number;
  order_count?: number;
  paid_order_count?: number;
  new_customer_count?: number;
  low_stock?: Array<{
    product_id?: string;
    variant_id?: string | null;
    quantity_on_hand?: number;
    quantity_reserved?: number;
    reorder_level?: number;
  }>;
};

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: result, error } = await supabase.functions.invoke(
        "admin-analytics",
        { method: "GET" }
      );
      if (error) setError(error.message);
      else setData(result as AnalyticsData);
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="mx-auto max-w-7xl px-6 py-12">Loading…</div>;
  if (error) return <div className="mx-auto max-w-7xl px-6 py-12 text-red-400">{error}</div>;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <p className="mb-2 text-sm font-medium text-[var(--accent-apex)]">Admin</p>
      <h1 className="mb-8">Analytics</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Revenue", value: `$${Number(data?.revenue ?? 0).toLocaleString()}` },
          { label: "Orders", value: String(data?.order_count ?? 0) },
          { label: "Paid orders", value: String(data?.paid_order_count ?? 0) },
          { label: "New customers", value: String(data?.new_customer_count ?? 0) },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ type: "spring", bounce: 0, duration: 0.45, delay: i * 0.06 }}
            className="raised p-6"
          >
            <p className="text-sm text-[var(--text-secondary)]">{stat.label}</p>
            <p className="mt-2 text-3xl font-semibold">{stat.value}</p>
          </motion.div>
        ))}
      </div>
      <div className="mt-8 raised p-6">
        <h2 className="mb-4 text-xl">Low stock</h2>
        {(data?.low_stock?.length ?? 0) === 0 ? (
          <p className="text-[var(--text-secondary)]">All inventory healthy.</p>
        ) : (
          <ul className="space-y-2">
            {data?.low_stock?.map((row, i) => (
              <li key={i} className="flex justify-between text-sm">
                <span>{row.product_id ?? "—"}</span>
                <span className="text-[var(--accent-apex)]">
                  {(row.quantity_on_hand ?? 0) - (row.quantity_reserved ?? 0)} / {row.reorder_level ?? 0}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}