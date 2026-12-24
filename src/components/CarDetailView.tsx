"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { demoCars, type DemoCar } from "@/lib/demo-cars";

const filters: Record<string, string> = {
  Cerulean: "none", "Electric Blue": "hue-rotate(-20deg) brightness(1.2)", "Neon Pink": "hue-rotate(105deg)",
  "Signal Red": "hue-rotate(135deg) saturate(1.4)", Titanium: "grayscale(1) brightness(1.35)",
  Midnight: "grayscale(.8) brightness(.6)", Carbon: "grayscale(1) brightness(.65)", Jetblack: "grayscale(1) brightness(.45)",
};
const glass = "border border-white/15 bg-white/5 shadow-[inset_0_1px_0_#fff3,0_30px_60px_#000a] backdrop-blur-2xl";
const ease = [0.23, 1, 0.32, 1] as const;

export function CarDetailView({ car, initialColor }: { car: DemoCar; initialColor?: string }) {
  const [color, setColor] = useState(car.colors.find((c) => c.name === initialColor) ?? car.colors[0]);
  const [step, setStep] = useState<"idle" | "form" | "done">("idle");
  const [name, setName] = useState("");
  const price = `$${car.price.toLocaleString("en-US")}`;

  function confirm(e: React.FormEvent) {
    e.preventDefault();
    try {
      const old = JSON.parse(localStorage.getItem("apex_demo_orders") || "[]");
      localStorage.setItem("apex_demo_orders", JSON.stringify([...old, { car: car.slug, color: color.name, name }]));
    } catch { /* storage may be blocked; the demo still continues */ }
    setStep("done");
  }

  return (
    <MotionConfig reducedMotion="user">
      <div dir="ltr" className="overflow-hidden px-5 pb-40 pt-6 md:px-12">
        <Link href="/cars" className="text-sm text-white/60 hover:text-white">← All cars</Link>

        <div className="relative mt-6 text-center">
          <p aria-hidden="true" className="pointer-events-none select-none whitespace-nowrap text-[clamp(4rem,17vw,17rem)] font-black italic uppercase leading-none text-white/10">{car.name}</p>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_40%_80%_at_50%_0%,#ffffff33,transparent)]" />
          <motion.img initial={{ opacity: 0, x: 140, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ duration: 0.8, ease }}
            src={`/cars/${car.slug}.png`} alt={`${car.name} in ${color.name}`}
            onError={(e) => { if (!e.currentTarget.src.endsWith("/apex-velocity-gt.png")) e.currentTarget.src = "/cars/apex-velocity-gt.png"; }}
            style={{ filter: filters[color.name] ?? "none" }}
            className="relative mx-auto -mt-[7vw] w-full max-w-5xl transition-[filter] duration-500 [mask-image:radial-gradient(closest-side,#000_72%,transparent)]" />
        </div>

        <div className="mx-auto mt-16 grid max-w-6xl gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-xs uppercase tracking-[.3em] text-[#ff2434]">{car.brand}</p>
            <h1 className="mt-3 !text-5xl">{car.name}</h1>
            <p className="mt-5 text-lg text-white/65">{car.tagline}</p>
            <p className="mt-4 text-sm text-white/45">A concept car for this demo. Figures are illustrative.</p>
          </div>
          <dl className="grid grid-cols-3 gap-4 md:col-span-6 md:col-start-7">
            {car.specs.map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06, ease }}>
                <dd className="text-2xl font-black italic tabular-nums md:text-4xl">{s.value}</dd>
                <dt className="mt-2 text-xs uppercase tracking-widest text-white/45">{s.label}</dt>
              </motion.div>
            ))}
          </dl>
        </div>

        <div className="mx-auto mt-20 flex max-w-6xl flex-wrap gap-3">
          {demoCars.filter((c) => c.id !== car.id).map((c) => (
            <Link key={c.id} href={`/cars/${c.slug}`} className="rounded-full border border-white/15 px-5 py-2 text-sm hover:bg-white/10">{c.name}</Link>
          ))}
        </div>

        <div className={`fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-[2rem] px-6 py-4 ${glass} bg-black/50`}>
          <div><b className="block text-xl tabular-nums">{price}</b><span className="text-xs text-white/60">{color.name}</span></div>
          <div className="flex gap-3">
            {car.colors.map((c) => (
              <button key={c.name} aria-label={c.name} aria-pressed={c === color} onClick={() => setColor(c)} style={{ background: c.hex }}
                className={`h-8 w-8 rounded-full border border-white/40 ${c === color ? "ring-2 ring-white ring-offset-2 ring-offset-black" : ""}`} />
            ))}
          </div>
          <button onClick={() => setStep("form")} className="rounded-full bg-[#ee1622] px-8 py-3 font-semibold">Reserve this car</button>
        </div>

        <AnimatePresence>
          {step !== "idle" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4 backdrop-blur-md">
              <motion.div role="dialog" aria-modal="true" aria-label="Reservation" initial={{ scale: 0.95, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.97 }} transition={{ duration: 0.25, ease }} className={`w-full max-w-md rounded-[2rem] p-8 ${glass}`}>
                {step === "form" ? (
                  <form onSubmit={confirm} className="space-y-4">
                    <h2 className="text-3xl">Reserve</h2>
                    <p className="text-white/65">{car.name}, {color.name}, {price}</p>
                    <input autoFocus required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" className="w-full rounded-full border border-white/20 bg-transparent px-5 py-3" />
                    <button className="w-full rounded-full bg-[#ee1622] py-3 font-semibold">Confirm demo reservation</button>
                  </form>
                ) : (
                  <div className="text-center">
                    <motion.p initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", bounce: 0.35 }} className="text-6xl text-[#ff2434]">✓</motion.p>
                    <h2 className="mt-3 text-3xl">Reserved</h2>
                    <p className="mt-2 text-white/65">Thanks, {name}. This is a demo, so nothing was charged.</p>
                  </div>
                )}
                <button onClick={() => setStep("idle")} className="mt-4 w-full py-2 text-sm text-white/60">Close</button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
