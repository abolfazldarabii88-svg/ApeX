"use client";

import { useEffect, useState } from "react";

type Order = { car: string; color: string; name: string };

export function Reservations() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const { authenticated } = await res.json();
        setOrders(authenticated ? JSON.parse(localStorage.getItem("apex_demo_orders") || "[]") : null);
      } catch { setOrders(null); }
    }
    load();
    const id = setInterval(load, 3000);
    return () => clearInterval(id);
  }, []);

  if (!orders) return null;
  return (
    <section className="mx-auto mt-10 max-w-7xl px-6">
      <h2 className="text-3xl">Reservations ({orders.length})</h2>
      {orders.map((o, i) => <p key={i} className="raised mt-3 p-4">{o.name}: {o.car}, {o.color}</p>)}
    </section>
  );
}
