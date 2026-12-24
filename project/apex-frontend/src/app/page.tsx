"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Gauge, Heart, Play, ShieldCheck, ShoppingBag, Sparkles, Truck } from "lucide-react";
import { demoCars } from "@/lib/demo-cars";

const paints = [
  { name: "Arctic Silver", hex: "#cbd5e1", hue: "0deg" },
  { name: "Apex Blue", hex: "#2f6bff", hue: "205deg" },
  { name: "Rosso Corsa", hex: "#c72d42", hue: "325deg" },
  { name: "Midnight", hex: "#151a24", hue: "0deg" },
  { name: "Emerald", hex: "#2b806d", hue: "145deg" },
];

const collections = [
  { no: "01", title: "Motorsport timepieces", sub: "Precision, measured in motion.", href: "/products?category=motorsport-watches", tag: "TIME / 01" },
  { no: "02", title: "Carbon atelier", sub: "Engineered lightness. Tactile detail.", href: "/products?category=carbon-fiber", tag: "MATERIAL / 02" },
  { no: "03", title: "Race equipment", sub: "Objects born from the circuit.", href: "/products?category=racing-equipment", tag: "PERFORMANCE / 03" },
];

export default function Home() {
  const [active, setActive] = useState(0);
  const [paint, setPaint] = useState(1);
  const [saved, setSaved] = useState(false);
  const car = demoCars[active];
  const currentPaint = paints[paint];
  const formattedPrice = useMemo(() => "$" + car.price.toLocaleString("en-US"), [car.price]);

  const changeCar = (direction: number) => {
    setActive((value) => (value + direction + demoCars.length) % demoCars.length);
    setPaint(1);
  };

  return (
    <div className="apex-home">
      <section className="apex-hero">
        <div className="apex-hero-grid" />
        <div className="apex-hero-glow apex-glow-one" />
        <div className="apex-hero-glow apex-glow-two" />
        <div className="apex-hero-topline">
          <span><i /> THE ART OF MOTION</span>
          <span>EST. MMXXIV <b>—</b> INDEPENDENT MOTORING ATELIER</span>
        </div>

        <div className="apex-hero-copy">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="apex-eyebrow">01 / THE APEX COLLECTION</motion.p>
          <AnimatePresence mode="wait">
            <motion.div key={car.id} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: .35 }}>
              <h1>BUILT TO<br /><span>MOVE</span><em>YOU.</em></h1>
              <p className="apex-hero-description">{car.tagline} A new perspective on performance, form and feeling.</p>
            </motion.div>
          </AnimatePresence>
          <div className="apex-hero-actions">
            <Link href={`/cars/${car.slug}`} className="apex-primary-cta">DISCOVER THE MACHINE <ArrowUpRight size={16} /></Link>
            <Link href="/cars" className="apex-text-link">EXPLORE ALL CARS <ArrowRight size={15} /></Link>
          </div>
          <div className="apex-hero-index"><strong>0{active + 1}</strong><span />0{demoCars.length}<small>SELECTED MACHINE</small></div>
        </div>

        <div className="apex-car-stage">
          <div className="apex-stage-orbit orbit-a" />
          <div className="apex-stage-orbit orbit-b" />
          <div className="apex-stage-caption"><span>APEX / STUDIO RENDER</span><span>01 — 05</span></div>
          <AnimatePresence mode="wait">
            <motion.div key={car.id + currentPaint.name} className="apex-car-image" initial={{ opacity: 0, x: 45, scale: .96 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: -35, scale: .97 }} transition={{ duration: .48, ease: "easeOut" }}>
              <Image src="/cars/apex-velocity-gt.png" alt={`${car.name} concept car`} fill priority sizes="(max-width: 900px) 100vw, 72vw" className="object-contain" style={{ filter: `hue-rotate(${currentPaint.hue}) saturate(1.16) contrast(1.08)` }} />
            </motion.div>
          </AnimatePresence>
          <div className="apex-image-shadow" />
          <div className="apex-image-watermark">A</div>
          <div className="apex-car-spec"><Gauge size={15} /><span>PERFORMANCE CONCEPT</span><b>{car.specs[0]?.value ?? "—"}</b></div>
        </div>

        <aside className="apex-paint-panel">
          <div className="apex-panel-heading"><span>PERSONALISE</span><span>01 / 03</span></div>
          <p>Choose your finish</p>
          <div className="apex-paint-list">
            {paints.map((item, index) => (
              <button key={item.name} onClick={() => setPaint(index)} className={paint === index ? "selected" : ""} aria-label={`Select ${item.name}`} title={item.name}>
                <span style={{ background: item.hex }} />{paint === index && <Check size={13} />}
              </button>
            ))}
          </div>
          <strong>{currentPaint.name}</strong>
          <div className="apex-panel-divider" />
          <span className="apex-panel-label">MODEL</span>
          <b className="apex-model-name">{car.name}</b>
          <span className="apex-model-price">{formattedPrice}</span>
          <button className="apex-panel-next" onClick={() => changeCar(1)}>NEXT MACHINE <ArrowRight size={14} /></button>
        </aside>

        <div className="apex-hero-bottom">
          <span>SCROLL TO EXPLORE <ArrowDown size={13} /></span>
          <span>DESIGNED FOR THE OBSESSED.</span>
          <span>01 — 05 <i /></span>
        </div>
      </section>

      <section className="apex-machine-strip">
        <div className="apex-strip-heading"><div><span className="apex-eyebrow">THE GARAGE / 01—05</span><h2>Choose your <i>machine.</i></h2></div><div className="apex-strip-controls"><button onClick={() => changeCar(-1)} aria-label="Previous car"><ChevronLeft /></button><button onClick={() => changeCar(1)} aria-label="Next car"><ChevronRight /></button></div></div>
        <div className="apex-machine-list">
          {demoCars.slice(0, 4).map((item, index) => (
            <button key={item.id} onClick={() => { setActive(index); setPaint(1); }} className={active === index ? "active" : ""}>
              <span className="apex-machine-number">0{index + 1}</span><span className="apex-machine-name">{item.name}</span><span className="apex-machine-type">{item.brand}</span><ArrowUpRight size={15} />
            </button>
          ))}
        </div>
      </section>

      <section className="apex-premium">
        <div className="apex-premium-copy">
          <span className="apex-eyebrow">02 / PREMIUM COLLECTION</span>
          <h2>Beyond the<br /><i>finish line.</i></h2>
          <p>Objects shaped by the spirit of motorsport. A considered collection of timepieces, materials and details for those who live in motion.</p>
          <Link href="/products" className="apex-outline-cta">EXPLORE THE COLLECTION <ArrowUpRight size={16} /></Link>
        </div>
        <div className="apex-feature-product">
          <div className="apex-product-top"><span>FEATURED OBJECT / 001</span><button aria-label="Save featured object" onClick={() => setSaved(!saved)} className={saved ? "saved" : ""}><Heart size={17} fill={saved ? "currentColor" : "none"} /></button></div>
          <div className="apex-watch-art" aria-label="Abstract chronograph illustration" role="img">
            <div className="watch-strap watch-strap-top" /><div className="watch-strap watch-strap-bottom" />
            <div className="watch-case"><div className="watch-bezel"><div className="watch-face"><span className="watch-marker marker-12" /><span className="watch-marker marker-3" /><span className="watch-marker marker-6" /><span className="watch-marker marker-9" /><i className="watch-hand hand-hour" /><i className="watch-hand hand-minute" /><i className="watch-hand hand-second" /><b>APEX</b><small>CHRONOGRAPH</small><span className="watch-subdial subdial-left" /><span className="watch-subdial subdial-right" /><span className="watch-subdial subdial-bottom" /></div></div></div>
            <div className="watch-crown" />
          </div>
          <div className="apex-product-bottom"><div><span>APEX / CHRONOGRAPH SERIES</span><h3>Velocity Chrono 01</h3><p>Brushed titanium · Automatic movement</p></div><div className="apex-product-price">$2,450</div></div>
          <Link href="/products?category=motorsport-watches" className="apex-product-link">VIEW THE TIMEPIECE <ArrowUpRight size={15} /></Link>
        </div>
      </section>

      <section className="apex-proof">
        <div><ShieldCheck /><strong>01</strong><span>DESIGNED WITH INTENT</span></div>
        <div><Sparkles /><strong>05</strong><span>CONCEPT MACHINES</span></div>
        <div><Truck /><strong>24/7</strong><span>ATELIER ACCESS</span></div>
        <div><Gauge /><strong>100%</strong><span>PURE PASSION</span></div>
      </section>

      <section className="apex-collections">
        <div className="apex-collections-heading"><div><span className="apex-eyebrow">03 / CURATED FOR THE DRIVE</span><h2>Explore the <i>atelier.</i></h2></div><Link href="/products">VIEW ALL OBJECTS <ArrowUpRight size={15} /></Link></div>
        <div className="apex-collection-grid">
          {collections.map((item, index) => <Link href={item.href} key={item.no} className={`apex-collection-card collection-${index + 1}`}><span>{item.tag}</span><div className="apex-collection-art"><div /><div /><div /></div><div className="apex-collection-card-bottom"><div><small>{item.no} / COLLECTION</small><h3>{item.title}</h3><p>{item.sub}</p></div><ArrowUpRight /></div></Link>)}
        </div>
      </section>

      <footer className="apex-footer"><Link href="/" className="apex-footer-logo">APEX<span>®</span></Link><p>THE ART OF MOTION. THE PURSUIT OF MORE.</p><div><Link href="/about">ATELIER</Link><Link href="/contact">CONTACT</Link><Link href="/admin">ADMIN</Link></div><small>© 2026 APEX ATELIER — CONCEPT EXPERIENCE</small></footer>

      <div className="apex-bottom-bar"><div className="apex-bottom-brand"><span className="apex-bottom-mark">A</span><div><b>APEX ATELIER</b><small>THE ART OF MOTION</small></div></div><div className="apex-bottom-center"><span className="apex-live-dot" /> CURRENTLY EXPLORING <b>{car.name.toUpperCase()}</b></div><Link href={`/cars/${car.slug}`} className="apex-bottom-cta">ENTER THE GARAGE <ArrowUpRight size={14} /></Link></div>
    </div>
  );
}
