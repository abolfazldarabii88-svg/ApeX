"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { demoCars } from "@/lib/demo-cars";
import { subscribeDemoProducts, getDemoProductsSnapshot } from "@/lib/demo-store";

export default function CarsPage() {
  const storedProducts = useSyncExternalStore(subscribeDemoProducts, getDemoProductsSnapshot, () => "[]");
  let customProducts: { id: string; name: string; price: string; category: string; description: string; status: "Published" | "Draft"; stock: string }[] = [];
  try { customProducts = JSON.parse(storedProducts); } catch { customProducts = []; }
  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 md:px-10">
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[.32em] text-[var(--accent-neon)]">APEX / The machines</p>
          <h1 className="max-w-4xl text-[clamp(3.5rem,9vw,8rem)]">A different<br/><span className="text-white/35">kind of drive.</span></h1>
        </div>
        <p className="max-w-xs text-sm leading-7 text-[var(--text-secondary)]">A curated collection of fictional concept machines. Every specification and price is presented for this interactive demo.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {demoCars.map((car, index) => (
          <Link href={`/cars/${car.slug}`} key={car.id} className="group liquid-glass overflow-hidden rounded-[2rem] transition-transform duration-500 hover:-translate-y-1">
            <div className="relative aspect-[16/9] overflow-hidden">
              <Image src="/cars/apex-velocity-gt.png" alt={`${car.name} concept render`} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" style={{filter:`hue-rotate(${index*42}deg) saturate(1.12)`}} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <span className="absolute left-5 top-5 rounded-full border border-white/15 bg-black/35 px-3 py-1 text-[10px] uppercase tracking-[.24em] backdrop-blur-xl">Concept 0{index+1}</span>
              <span className="absolute bottom-5 right-5 text-xs uppercase tracking-[.2em] text-white/65">Explore ↗</span>
            </div>
            <div className="flex items-end justify-between gap-4 p-6 md:p-8">
              <div><p className="text-[10px] uppercase tracking-[.24em] text-[var(--text-muted)]">{car.brand}</p><h2 className="mt-3 text-3xl">{car.name}</h2><p className="mt-2 text-sm text-[var(--text-secondary)]">{car.tagline}</p></div>
              <p className="shrink-0 text-lg font-semibold">${car.price.toLocaleString("en-US")}</p>
            </div>
          </Link>
        ))}
      </div>
      {customProducts.filter(product => product.status === "Published").length > 0 && <section className="mt-20"><p className="mb-4 text-xs uppercase tracking-[.3em] text-[var(--accent-neon)]">Atelier / Curated additions</p><h2 className="mb-8 text-4xl">New to the collection.</h2><div className="grid gap-4 md:grid-cols-2">{customProducts.filter(product => product.status === "Published").map((product, index) => <article key={product.id} className="liquid-glass overflow-hidden rounded-[1.7rem]"><div className="relative aspect-[16/7]"><Image src="/cars/apex-velocity-gt.png" alt={`${product.name} demo visual`} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" style={{filter:`hue-rotate(${index*51}deg)`}}/></div><div className="p-6"><p className="text-[10px] uppercase tracking-[.24em] text-white/40">{product.category}</p><h3 className="mt-2 text-2xl">{product.name}</h3><p className="mt-2 text-sm text-white/55">{product.description}</p><div className="mt-4 flex justify-between text-sm"><span>${Number(product.price).toLocaleString("en-US")}</span><span className="text-white/40">Demo inventory: {product.stock}</span></div></div></article>)}</div></section>}
      <div className="mt-16 border-t border-white/10 pt-8 text-xs uppercase tracking-[.22em] text-white/35">Concept vehicles · Demo prices · APEX Atelier 2026</div>
    </div>
  );
}
