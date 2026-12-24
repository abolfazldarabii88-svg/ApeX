"use client";

import { demoCars } from "@/lib/demo-cars";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import Link from "next/link";
import { useState } from "react";

const paints = [
  { name: "Original", dot: "#111", filter: "none" },
  { name: "Silver", dot: "#eee", filter: "grayscale(1) brightness(1.35)" },
  { name: "Racing Red", dot: "#d3121f", filter: "hue-rotate(140deg) saturate(1.4)" },
  { name: "Blue", dot: "#1d5fd0", filter: "hue-rotate(0deg) saturate(1.3)" },
  { name: "Gold", dot: "#f5ad10", filter: "hue-rotate(185deg) saturate(1.5)" },
];

const glass = "border border-white/15 bg-white/5 shadow-[inset_0_1px_0_#fff3,0_20px_50px_#0008] backdrop-blur-2xl";
const fallback = "/cars/apex-velocity-gt.png";

function Car({ slug, name, filter, className }: { slug: string; name: string; filter?: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/cars/${slug}.png`}
      onError={(e) => { if (!e.currentTarget.src.endsWith(fallback)) e.currentTarget.src = fallback; }}
      alt={name}
      draggable={false}
      className={className}
      style={{ filter }}
    />
  );
}

export function HeroCarStack() {
  const [index, setIndex] = useState(0);
  const [paint, setPaint] = useState(paints[0]);
  const car = demoCars[index];
  const go = (i: number) => { setIndex((i + demoCars.length) % demoCars.length); setPaint(paints[0]); };

  return (
    <MotionConfig reducedMotion="user">
    <section dir="ltr" tabIndex={0} aria-label="Car showroom" onKeyDown={(e) => { if (e.key === "ArrowRight") go(index + 1); if (e.key === "ArrowLeft") go(index - 1); }} className="relative overflow-hidden bg-[#050607] px-4 pb-10 pt-28 text-white md:px-10">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(ellipse_45%_70%_at_62%_0%,#ffffff2b,transparent)]" />

      <div className="relative min-h-[540px]">
        <div className="relative z-20 max-w-2xl">
          <p className="text-xs tracking-[.35em] text-white/60">{"// AUTOMOTIVE LIFESTYLE"}</p>
          <h1 className="mt-4 text-[clamp(3rem,6.5vw,7rem)] font-black italic uppercase leading-[.92]">
            Engineered<br /><span className="text-white/70">for the</span><br /><span className="text-[#ff2434]">Obsessed.</span>
          </h1>
          <p className="mt-6 max-w-md text-white/70">More than a store. A lifestyle for true automotive enthusiasts.</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/cars" className="rounded-full bg-[#ee1622] px-8 py-3 font-semibold transition hover:-translate-y-1 active:scale-95">Explore Collection ›</Link>
            <Link href="/about" className="rounded-full border border-white/25 px-8 py-3 transition hover:bg-white/10">Our Story ›</Link>
          </div>
        </div>

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={car.id}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 70) go(index + (info.offset.x < 0 ? 1 : -1)); }}
            initial={{ opacity: 0, x: 220, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -120, transition: { duration: 0.2 } }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 cursor-grab lg:absolute lg:bottom-0 lg:right-[6%] lg:w-[68%]"
          >
            <Car slug={car.slug} name={car.name} filter={paint.filter} className="w-full [mask-image:radial-gradient(closest-side,#000_70%,transparent)] drop-shadow-2xl transition-[filter] duration-700" />
          </motion.div>
        </AnimatePresence>

        <div className={`relative z-20 mt-4 w-56 rounded-3xl p-5 lg:absolute lg:right-0 lg:top-16 ${glass}`}>
          <p className="mb-3 text-sm">Choose Color</p>
          <div className="flex justify-between">
            {paints.map((p) => (
              <button key={p.name} aria-label={p.name} aria-pressed={p === paint} onClick={() => setPaint(p)}
                className={`h-7 w-7 rounded-full transition hover:scale-125 ${p === paint ? "ring-2 ring-white ring-offset-2 ring-offset-black" : ""}`}
                style={{ background: p.dot }} />
            ))}
          </div>
          <p className="mt-4 text-sm text-white/70">{paint.name}</p>
        </div>
      </div>

      <div className={`relative z-20 flex items-center gap-3 rounded-[3rem] p-3 ${glass}`}>
        <button onClick={() => go(index - 1)} aria-label="Previous car" className="h-11 w-11 shrink-0 rounded-full border border-white/40 hover:bg-white/15 active:scale-90">←</button>
        <div className="flex flex-1 gap-2 overflow-x-auto">
          {demoCars.map((c, i) => (
            <button key={c.id} onClick={() => go(i)} className="relative min-w-40 flex-1 rounded-2xl p-2">
              {i === index && <motion.span layoutId="active-car" className="absolute inset-0 rounded-2xl border border-white/30 bg-white/10" />}
              <Car slug={c.slug} name="" className="relative mx-auto h-16 w-full object-cover rounded-xl" />
              <span className="relative block text-sm">{c.name}</span>
              <span className="relative block text-sm font-semibold tabular-nums text-[#ff2434]">${c.price.toLocaleString("en-US")}</span>
            </button>
          ))}
        </div>
        <button onClick={() => go(index + 1)} aria-label="Next car" className="h-11 w-11 shrink-0 rounded-full border border-white/40 hover:bg-white/15 active:scale-90">→</button>
      </div>

      <div className="relative z-20 mt-5 text-center">
        <Link href={`/cars/${car.slug}`} className="inline-block rounded-full bg-white px-10 py-3 font-semibold text-black transition hover:scale-105">View {car.name} ›</Link>
      </div>

      <div className="relative z-20 mt-16 grid items-center gap-8 border-t border-white/10 pt-12 lg:grid-cols-[1.4fr_1fr_auto]">
        <div>
          <h2 className="text-5xl font-black italic uppercase leading-none">Premium<br />Collection</h2>
          <p className="mt-4 max-w-sm text-white/60">Exclusive selection of the world’s most iconic automotive masterpieces.</p>
          <Link href="/products" className="mt-6 inline-block rounded-full border border-white/25 px-7 py-3 hover:bg-white/10">View All Collection ›</Link>
        </div>
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`rounded-3xl p-7 ${glass}`}>
          <p className="text-xs tracking-[.3em] text-[#ff2434]">{"// LIMITED EDITION"}</p>
          <h3 className="mt-3 text-2xl">APEX Heritage Chronograph</h3>
          <p className="mt-3 text-2xl font-bold tabular-nums">$12,999 <s className="text-sm font-normal text-white/40">$15,999</s></p>
          <Link href="/products?category=motorsport-watches" className="mt-5 inline-block rounded-full border border-white/30 px-6 py-2 hover:bg-white/10">View watches ›</Link>
        </motion.div>
        <ul className="space-y-5">
          {[["20+", "Premium Brands"], ["100%", "Authentic Products"], ["24/7", "Support"]].map(([n, l]) => (
            <li key={l}><b className="block text-xl tabular-nums">{n}</b><span className="text-sm text-white/60">{l}</span></li>
          ))}
        </ul>
      </div>
    </section>
    </MotionConfig>
  );
}
