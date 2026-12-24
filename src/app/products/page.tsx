"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { getDemoProductsSnapshot, subscribeDemoProducts, type StoredDemoProduct } from "@/lib/demo-store";

const base: StoredDemoProduct[] = [
  { id: "d1", name: "Heritage Chronograph", price: "12999", category: "Watches", description: "Black steel with red timing marks.", status: "Published", stock: "5" },
  { id: "d2", name: "Carbon Helmet Stand", price: "420", category: "Carbon", description: "Twill weave, weighted base.", status: "Published", stock: "20" },
  { id: "d3", name: "Driver Gloves", price: "260", category: "Racing", description: "Perforated leather with grip palm.", status: "Published", stock: "14" },
  { id: "d4", name: "1:18 Track Model", price: "380", category: "Models", description: "Numbered display piece.", status: "Published", stock: "8" },
];

export default function ShopPage() {
  const raw = useSyncExternalStore(subscribeDemoProducts, getDemoProductsSnapshot, () => "[]");
  const [category, setCategory] = useState("All");
  const all = useMemo(() => {
    try { return [...base, ...(JSON.parse(raw) as StoredDemoProduct[]).filter((p) => p.status === "Published")]; } catch { return base; }
  }, [raw]);
  const categories = ["All", ...new Set(all.map((p) => p.category))];
  const shown = category === "All" ? all : all.filter((p) => p.category === category);

  return (
    <div dir="ltr" className="mx-auto max-w-7xl px-6 py-20">
      <h1>The<br /><span className="text-[#ff2434]">objects</span></h1>
      <div className="mt-10 inline-flex flex-wrap gap-1 rounded-full border border-white/15 bg-white/5 p-2 backdrop-blur-2xl">
        {categories.map((c) => (
          <button key={c} aria-pressed={c === category} onClick={() => setCategory(c)} className={`rounded-full px-5 py-2 text-sm ${c === category ? "bg-white text-black" : "text-white/70"}`}>{c}</button>
        ))}
      </div>
      <div className="mt-16 grid gap-8 md:grid-cols-12">
        {shown.map((p, i) => (
          <article key={p.id} className={`raised flex min-h-80 flex-col justify-end p-8 ${i % 3 === 0 ? "md:col-span-7" : "md:col-span-5"}`}>
            <p className="text-xs uppercase tracking-[.3em] text-white/45">{p.category}</p>
            <h2 className="mt-3 !text-3xl">{p.name}</h2>
            <p className="mt-3 text-white/60">{p.description}</p>
            <div className="mt-6 flex items-center justify-between">
              <b className="text-2xl tabular-nums">${Number(String(p.price).replace(/[^0-9.]/g, "")).toLocaleString("en-US")}</b>
              <Link href="/contact" className="rounded-full border border-white/25 px-6 py-2 text-sm">Ask about it ›</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
