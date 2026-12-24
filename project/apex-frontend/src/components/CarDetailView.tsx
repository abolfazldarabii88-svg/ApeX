"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import type { DemoCar } from "@/lib/demo-cars";

export function CarDetailView({ car, initialColor }: { car: DemoCar; initialColor?: string }) {
  const initialIndex = Math.max(
    0,
    car.colors.findIndex((color) => color.name === initialColor)
  );
  const [colorIndex, setColorIndex] = useState(initialIndex === -1 ? 0 : initialIndex);
  const color = car.colors[colorIndex] ?? car.colors[0];

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <nav className="mb-8 text-sm text-[var(--text-secondary)]">
        <Link href="/" className="hover:text-[var(--text-primary)]">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span>{car.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0, duration: 0.75 }}
          className="liquid-glass studio-shadow relative aspect-[16/10] overflow-hidden rounded-[2rem]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(47,107,255,0.22),transparent_42%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(255,46,136,0.12),transparent_40%)]" />
          <Image
            src="/cars/apex-velocity-gt.png"
            alt={`${car.name} premium studio render`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover transition-all duration-700"
            style={{ filter: `hue-rotate(${colorIndex * 48}deg) saturate(1.12) contrast(1.08)` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          <span className="absolute bottom-5 left-6 rounded-full border border-white/15 bg-black/35 px-4 py-2 text-[10px] uppercase tracking-[.24em] text-white/75 backdrop-blur-xl">APEX / Atelier render</span>
        </motion.div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent-blue-soft)]">
            {car.brand}
          </p>
          <h1 className="mt-4">{car.name}</h1>
          <p className="mt-4 text-5xl font-bold tracking-[-0.05em]">
            ${car.price.toLocaleString()}
          </p>
          <p className="mt-6 text-lg text-[var(--text-secondary)]">{car.tagline}</p>

          <div className="mt-8">
            <p className="mb-3 text-sm font-semibold">Paint</p>
            <div className="flex flex-wrap gap-3">
              {car.colors.map((itemColor, itemColorIndex) => (
                <button
                  key={itemColor.name}
                  onClick={() => setColorIndex(itemColorIndex)}
                  className={`h-11 w-11 rounded-full border-2 transition-transform hover:scale-110 ${
                    itemColorIndex === colorIndex ? "border-white" : "border-transparent"
                  }`}
                  style={{ backgroundColor: itemColor.hex }}
                  aria-label={`Select ${itemColor.name}`}
                />
              ))}
            </div>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">{color.name}</p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/contact?subject=Reservation"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-apex)] px-8 py-4 text-sm font-semibold text-white shadow-[0_12px_40px_rgba(47,107,255,.28)] transition-all hover:-translate-y-1 hover:shadow-[0_18px_55px_rgba(47,107,255,.42)]"
            >
              Request a private viewing <span aria-hidden="true">↗</span>
            </Link>
            <Link href="/cars" className="inline-flex items-center rounded-full border border-white/15 px-7 py-4 text-sm font-semibold text-white/80 transition-colors hover:bg-white/10">Explore all cars</Link>
          </div>

          <dl className="mt-10 grid gap-4 border-t border-[var(--border-subtle)] pt-8 sm:grid-cols-3">
            {car.specs.map((spec) => (
              <div key={spec.label}>
                <dt className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  {spec.label}
                </dt>
                <dd className="mt-2 text-xl font-semibold">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}