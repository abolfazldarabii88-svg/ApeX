"use client";

import { HeroCarStack } from "@/components/HeroCarStack";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Shield, Truck, RotateCcw } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { demoCars } from "@/lib/demo-cars";

const features = [
  { icon: Shield, label: "Authenticated", text: "Every object verified and numbered" },
  { icon: Truck, label: "Global delivery", text: "Insured worldwide shipping" },
  { icon: RotateCcw, label: "30-day return", text: "On all standard orders" },
  { icon: Sparkles, label: "Limited runs", text: "Numbered editions, never reissued" },
];

export default function Home() {
  const linkFor = (label: string) => {
    switch (label) {
      case "Catalog":
        return "/cars";
      case "Watches":
        return "/products?category=motorsport-watches";
      case "Carbon":
        return "/products?category=carbon-fiber";
      case "Racing":
        return "/products?category=racing-equipment";
      case "Contact":
        return "/contact";
      case "Shipping":
        return "/shipping";
      case "Returns":
        return "/returns";
      default:
        return "/about";
    }
  };

  return (
    <div className="overflow-hidden">
      <HeroCarStack />

      {/* 2. Featured products */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-12 flex items-end justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-[var(--accent-apex)]">Selected</p>
            <h2>Featured objects</h2>
          </div>
          <Link
            href="/products"
            className="hidden text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] md:inline-flex"
          >
            View all →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {demoCars.slice(0, 3).map((car, i) => (
            <motion.article key={car.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} whileHover={{ y: -6 }} viewport={{ once: true, margin: "-80px" }} transition={{ type: "spring", bounce: 0, duration: 0.55, delay: i * 0.08 }} className="raised group overflow-hidden">
              <Link href={`/cars/${car.slug}`}>
                <div className="relative aspect-[4/3] overflow-hidden bg-[var(--surface)]">
                  <Image src="/cars/apex-velocity-gt.png" alt={`${car.name} concept`} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" style={{ filter: `hue-rotate(${i * 42}deg) saturate(1.1)` }} />
                  <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/35 px-3 py-1 text-[9px] uppercase tracking-[.22em] backdrop-blur-xl">Concept 0{i + 1}</span>
                </div>
                <div className="p-6"><p className="text-xs font-medium uppercase tracking-[.2em] text-[var(--text-muted)]">{car.brand}</p><h3 className="mt-3 text-2xl">{car.name}</h3><p className="mt-2 text-sm text-[var(--text-secondary)]">{car.tagline}</p><div className="mt-5 flex items-center justify-between"><span className="text-lg font-semibold">${car.price.toLocaleString("en-US")}</span><span className="text-sm text-[var(--accent-apex)]">Explore ↗</span></div></div>
              </Link>
            </motion.article>
          ))}
        </div>
      </section>

      {/* 3. Categories */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--surface)] py-24">
        <div className="mx-auto max-w-7xl px-6">
          <p className="mb-2 text-sm font-medium text-[var(--accent-apex)]">Catalog</p>
          <h2 className="mb-12">Six disciplines</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Motorsport Watches", slug: "motorsport-watches", count: "Chronographs" },
              { name: "Carbon Fiber", slug: "carbon-fiber", count: "Autoclave-cured" },
              { name: "Racing Equipment", slug: "racing-equipment", count: "Track-ready" },
              { name: "Sports Car Accessories", slug: "sports-car-accessories", count: "Premium details" },
              { name: "Collectible Models", slug: "collectible-models", count: "Museum-grade" },
              { name: "Limited Editions", slug: "limited-editions", count: "Numbered" },
            ].map((cat, i) => (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ type: "spring", bounce: 0, duration: 0.4, delay: i * 0.06 }}
              >
                <Link
                  href={`/products?category=${cat.slug}`}
                  className="group block rounded-2xl border border-[var(--border-subtle)] p-8 transition-colors hover:border-[var(--accent-apex)]"
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                    {cat.count}
                  </p>
                  <h3 className="mt-2 text-2xl">{cat.name}</h3>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm text-[var(--accent-apex)] opacity-0 transition-opacity group-hover:opacity-100">
                    Browse <ArrowRight size={14} />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Editorial — one idea */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-[var(--accent-apex)]">Atelier</p>
            <h2>Crafted, not manufactured</h2>
            <p className="mt-6 text-lg text-[var(--text-secondary)]">
              Every APEX object begins with a material and a purpose. We work
              with Swiss chronograph makers, carbon-fiber autoclaves, and
              FIA-homologated ateliers. Each piece is numbered, documented, and
              built to outlast the season that inspired it.
            </p>
            <Link
              href="/about"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-apex)]"
            >
              Read the atelier story <ArrowRight size={14} />
            </Link>
          </div>
          <motion.div
              initial={{ opacity: 0, scale: 1.02 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ type: "spring", bounce: 0, duration: 0.7 }}
              className="relative aspect-[4/3] overflow-hidden rounded-2xl"
            >
              <Image
                src="/design/velocity-01.png"
                alt="APEX velocity study"
                width={1600}
                height={2200}
                className="h-full w-full object-cover"
              />
            </motion.div>
        </div>
      </section>

      {/* 5. Limited editions */}
      <section className="bg-[var(--surface)] py-24">
        <div className="mx-auto max-w-7xl px-6">
          <p className="mb-2 text-sm font-medium text-[var(--accent-apex)]">Numbered</p>
          <h2 className="mb-4">Limited editions</h2>
          <p className="mb-12 max-w-2xl text-[var(--text-secondary)]">
            Fifty pieces. Five hundred. Once they are gone, they are not reissued.
            Each carries a provenance card signed by the maker.
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { name: "APEX x Chronosport Founders Edition", edition: "01 / 50", price: 12500 },
              { name: "Scalehaus 1:18 GT-R LM 1995", edition: "118 / 250", price: 420 },
            ].map((item) => (
              <div key={item.name} className="raised p-8">
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  {item.edition}
                </p>
                <h3 className="mt-2 text-2xl">{item.name}</h3>
                <p className="mt-4 text-2xl font-semibold">
                  ${item.price.toLocaleString()}
                </p>
                <Link
                  href="/products"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-apex)]"
                >
                  Inquire <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Materials */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <p className="mb-2 text-sm font-medium text-[var(--accent-apex)]">Materials</p>
        <h2 className="mb-12">What we build with</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { name: "Grade 5 titanium", text: "Machined, bead-blasted, PVD-finished" },
            { name: "3K twill carbon", text: "Autoclave-cured, hand-laid" },
            { name: "Aramid & silicone", text: "FIA-homologated, track-tested" },
          ].map((m) => (
            <div key={m.name} className="border-t border-[var(--border-subtle)] pt-6">
              <h3 className="text-xl">{m.name}</h3>
              <p className="mt-2 text-[var(--text-secondary)]">{m.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Trust features */}
      <section className="border-t border-[var(--border-subtle)] py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.label} className="flex items-start gap-4">
                <Icon size={20} className="mt-1 text-[var(--accent-apex)]" />
                <div>
                  <p className="font-semibold">{f.label}</p>
                  <p className="text-sm text-[var(--text-secondary)]">{f.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="border-t border-[var(--border-subtle)] py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <p className="text-xl font-bold">APEX</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Premium automotive lifestyle objects.
              </p>
            </div>
            {[
              { title: "Shop", links: ["Catalog", "Watches", "Carbon", "Racing"] },
              { title: "Atelier", links: ["Story", "Materials", "Process"] },
              { title: "Support", links: ["Shipping", "Returns", "Contact"] },
            ].map((col) => (
              <div key={col.title}>
                <p className="mb-3 text-sm font-semibold">{col.title}</p>
                <ul className="space-y-2">
                  {col.links.map((l) => (
                    <li key={l}>
                      <Link
                        href={linkFor(l)}
                        className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        {l}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-12 text-xs text-[var(--text-muted)]">
            © 2026 APEX Atelier. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}