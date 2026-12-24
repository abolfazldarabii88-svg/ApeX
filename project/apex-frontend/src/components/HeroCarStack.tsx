"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { demoCars } from "@/lib/demo-cars";
import { subscribeDemoContent, getDemoContentSnapshot } from "@/lib/demo-store";

export function HeroCarStack() {
  const [index, setIndex] = useState(0);
  const [colorIndex, setColorIndex] = useState(0);
  const [cardWidth, setCardWidth] = useState(760);
  const trackRef = useRef<HTMLDivElement>(null);
  const contentSnapshot = useSyncExternalStore(subscribeDemoContent, getDemoContentSnapshot, () => "{}");
  let heroCopy: { heroTitle?: string; heroSubtitle?: string; cta?: string } = {};
  try { heroCopy = JSON.parse(contentSnapshot); } catch { heroCopy = {}; }

  const car = demoCars[index];

  useEffect(() => {
    const measure = () => {
      const first = trackRef.current?.firstElementChild as HTMLElement | null;
      if (first) setCardWidth(first.offsetWidth + 24);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const next = () => {
    setIndex((value) => Math.min(value + 1, demoCars.length - 1));
    setColorIndex(0);
  };
  const previous = () => {
    setIndex((value) => Math.max(value - 1, 0));
    setColorIndex(0);
  };

  return (
    <section className="relative min-h-[92vh] overflow-hidden px-6 py-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(47,107,255,0.24),transparent_42%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_76%,rgba(255,46,136,0.14),transparent_38%)]" />
      <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:4rem_4rem]" />

      <div className="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:items-end">
        <div className="max-w-xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent-blue-soft)]">
            APEX / VELOCITY STACK
          </p>
          <h1 data-admin-hero-title className="text-[var(--text-primary)]">{heroCopy.heroTitle || "Objects that move before you do."}</h1>
          <p data-admin-hero-subtitle className="mt-6 max-w-md text-lg text-[var(--text-secondary)]">
            {heroCopy.heroSubtitle || "A living hero moment: swipe the stack, change the paint, and enter the machine."}
          </p>
        </div>

        <div className="relative">
          <motion.div
            drag="x"
            dragConstraints={{ left: -(demoCars.length - 1) * cardWidth, right: 0 }}
            dragElastic={0.12}
            dragMomentum={false}
            animate={{ x: -index * cardWidth }}
            transition={{ type: "spring", bounce: 0, duration: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -90) next();
              else if (info.offset.x > 90) previous();
            }}
            className="flex cursor-grab gap-6 active:cursor-grabbing"
            ref={trackRef}
          >
            {demoCars.map((item, itemIndex) => (
              <motion.article
                key={item.id}
                className="w-[min(82vw,760px)] shrink-0"
                animate={{
                  scale: itemIndex === index ? 1 : 0.91,
                  opacity: itemIndex === index ? 1 : 0.36,
                  rotateY: itemIndex === index ? 0 : itemIndex < index ? 7 : -7,
                  filter: itemIndex === index ? "blur(0px)" : "blur(1.5px)",
                }}
                transition={{ type: "spring", stiffness: 95, damping: 18, mass: 0.8 }}
              >
                <div className="liquid-glass studio-shadow relative overflow-hidden rounded-[2rem] p-6">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(47,107,255,0.18),transparent_42%)]" />
                  <div className="relative aspect-[16/9] overflow-hidden rounded-[1.4rem]">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_75%,rgba(55,115,255,.25),transparent_58%)]" />
                    <Image
                      src="/cars/apex-velocity-gt.png"
                      alt={`${item.name} studio render`}
                      fill
                      priority={itemIndex === 0}
                      sizes="(max-width: 768px) 90vw, 760px"
                      className="object-cover transition-all duration-700 ease-out"
                      style={{ filter: `hue-rotate(${itemIndex * 42 + colorIndex * 28}deg) saturate(1.12) contrast(1.08)` }}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/5" />
                    <span className="absolute left-5 top-5 rounded-full border border-white/15 bg-black/30 px-3 py-1 text-[10px] uppercase tracking-[.25em] text-white/70 backdrop-blur-xl">Studio / 0{itemIndex + 1}</span>
                  </div>
                  <div className="relative mt-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--text-muted)]">
                        {item.brand}
                      </p>
                      <h2 className="mt-2 text-3xl">{item.name}</h2>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">{item.tagline}</p>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>

          <div className="liquid-glass studio-shadow mt-8 flex flex-col gap-5 rounded-[2rem] p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--text-muted)]">
                {car.brand}
              </p>
              <h3 className="mt-1 text-2xl">{car.name}</h3>
              <p className="mt-1 text-4xl font-bold tracking-[-0.05em]">
                ${car.price.toLocaleString()}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {car.colors.map((itemColor, itemColorIndex) => (
                <button
                  key={itemColor.name}
                  onClick={() => setColorIndex(itemColorIndex)}
                  className={`h-10 w-10 rounded-full border-2 transition-transform hover:scale-110 ${
                    itemColorIndex === colorIndex ? "border-white" : "border-transparent"
                  }`}
                  style={{ backgroundColor: itemColor.hex }}
                  aria-label={`Select ${itemColor.name}`}
                />
              ))}
              <Link
                href={`/cars/${car.slug}?color=${encodeURIComponent(car.colors[colorIndex]?.name ?? car.colors[0].name)}`}
                className="group inline-flex items-center rounded-full bg-[var(--accent-apex)] px-5 py-2 text-sm font-semibold text-white shadow-[0_12px_42px_rgba(47,107,255,.25)] transition-all duration-500 ease-[cubic-bezier(.32,.72,0,1)] hover:-translate-y-1 hover:shadow-[0_18px_52px_rgba(47,107,255,.42)]"
                data-admin-hero-cta
              >
                <span data-admin-hero-cta-text>{heroCopy.cta || "Enter build"}</span>
                <span className="ml-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-0.5">↗</span>
              </Link>
            </div>
          </div>

          <div className="mt-5 flex justify-center gap-2">
            {demoCars.map((item, itemIndex) => (
              <button
                key={item.id}
                onClick={() => {
                setIndex(itemIndex);
                setColorIndex(0);
              }}
                className={`h-2 rounded-full transition-all ${itemIndex === index ? "w-8 bg-[var(--accent-apex)]" : "w-2 bg-white/25"}`}
                aria-label={`Show ${item.name}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}