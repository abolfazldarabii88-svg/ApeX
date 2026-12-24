"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { demoCars } from "@/lib/demo-cars";

type Order = { car: string; color: string; name: string };

export default function CartPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => {
    // Read after mount so server and client render the same first HTML.
    const id = requestAnimationFrame(() => {
      try { setOrders(JSON.parse(localStorage.getItem("apex_demo_orders") || "[]")); } catch { setOrders([]); }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  function remove(index: number) {
    const next = orders.filter((_, i) => i !== index);
    setOrders(next);
    try { localStorage.setItem("apex_demo_orders", JSON.stringify(next)); } catch { /* storage blocked */ }
  }

  const rows = orders.map((o, i) => ({ ...o, i, item: demoCars.find((c) => c.slug === o.car) })).filter((r) => r.item);
  const total = rows.reduce((sum, r) => sum + r.item!.price, 0);

  return (
    <div dir="ltr" className="mx-auto max-w-4xl px-6 py-20">
      <h1>Your<br /><span className="text-[#ff2434]">garage</span></h1>
      <div className="mt-14 space-y-4">
        {rows.map((r) => (
          <div key={r.i} className="raised flex flex-wrap items-center justify-between gap-4 p-6">
            <div><b className="text-xl">{r.item!.name}</b><p className="text-sm text-white/60">{r.color}, reserved by {r.name}</p></div>
            <b className="tabular-nums">${r.item!.price.toLocaleString("en-US")}</b>
            <button onClick={() => remove(r.i)} className="rounded-full border border-white/25 px-5 py-2 text-sm">Remove</button>
          </div>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="text-white/60">No reservations yet. <Link href="/cars" className="underline">Choose a car</Link>.</p>
      ) : (
        <p className="mt-10 text-right text-3xl font-black italic tabular-nums">Total ${total.toLocaleString("en-US")}</p>
      )}
    </div>
  );
}
