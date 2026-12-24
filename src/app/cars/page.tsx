"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { demoCars } from "@/lib/demo-cars";

export default function CarsPage() {
  const [query, setQuery] = useState("");
  const cars = demoCars.filter((c) => `${c.name} ${c.brand}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <MotionConfig reducedMotion="user">
      <div dir="ltr" className="mx-auto max-w-7xl px-6 py-16">
        <h1>The<br /><span className="text-[#ff2434]">machines</span></h1>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search cars or brands" aria-label="Search cars or brands"
          className="mt-10 w-full max-w-md rounded-full border border-white/20 bg-white/5 px-6 py-3 backdrop-blur-2xl" />
        <div className="mt-16 space-y-24">
          <AnimatePresence mode="popLayout" initial={false}>
            {cars.map((car, i) => (
              <motion.article key={car.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                <Link href={`/cars/${car.slug}`} className="group grid items-center gap-8 md:grid-cols-12">
                  <div className={`relative md:col-span-8 ${i % 2 ? "md:order-2" : ""}`}>
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_70%_at_50%_0%,#ffffff2b,transparent)]" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/cars/${car.slug}.png`} alt={car.name}
                      onError={(e) => { if (!e.currentTarget.src.endsWith("/apex-velocity-gt.png")) e.currentTarget.src = "/cars/apex-velocity-gt.png"; }}
                      className="relative w-full transition-transform duration-300 [mask-image:radial-gradient(closest-side,#000_70%,transparent)] group-hover:scale-[1.03]" />
                  </div>
                  <div className="md:col-span-4">
                    <p className="text-xs uppercase tracking-[.3em] text-white/45">{car.brand}</p>
                    <h2 className="mt-3 !text-4xl">{car.name}</h2>
                    <p className="mt-4 text-white/60">{car.tagline}</p>
                    <p className="mt-6 text-2xl font-bold tabular-nums">${car.price.toLocaleString("en-US")}</p>
                    <span className="mt-4 inline-block rounded-full border border-white/25 px-6 py-2 group-hover:bg-white/10">View and reserve ›</span>
                  </div>
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
          {cars.length === 0 && <p className="text-white/60">No car matches “{query}”. Try another name.</p>}
        </div>
      </div>
    </MotionConfig>
  );
}
