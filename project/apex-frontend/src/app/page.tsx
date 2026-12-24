"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Heart, Pause, Play, Search, ShoppingCart, Sun, Volume2 } from "lucide-react";
import { demoCars } from "@/lib/demo-cars";

const paints = [
  { name: "Midnight Black", color: "#08090c", filter: "none" },
  { name: "Arctic White", color: "#f0f1f3", filter: "grayscale(1) brightness(1.7)" },
  { name: "Racing Red", color: "#d80d25", filter: "hue-rotate(135deg) saturate(1.35)" },
  { name: "Apex Blue", color: "#1761c9", filter: "hue-rotate(195deg) saturate(1.3)" },
  { name: "Signal Yellow", color: "#f0b313", filter: "hue-rotate(285deg) saturate(1.45)" },
];

const garage = [
  { name: "Porsche 911 GT3 RS", price: "$289,000", brand: "PORSCHE", filter: "none", image: "https://mir-s3-cdn-cf.behance.net/project_modules/1400_webp/63077090134965.5e0ed24dec176.jpg" },
  { name: "BMW M4 Competition", price: "$142,000", brand: "BMW", filter: "none", image: "https://pub-2581946c35634f46958be8b522976200.r2.dev/2026-BMW-M4-Competition-Coupe-DSP-Alpine-White-300.webp" },
  { name: "Mercedes-AMG GT R", price: "$195,000", brand: "MERCEDES-AMG", filter: "none", image: "https://cdn.prod.website-files.com/654458bd0563b651a567ba57/685228e6cc7bbfe9dfd6e8ce_AMG%20GTR%20Blue%20-1.jpg" },
  { name: "Ferrari 296 GTB", price: "$310,000", brand: "FERRARI", filter: "none", image: "https://editorial.pxcrush.net/carsales/general/editorial/ferrari-296-gtb-review-03.jpg?height=725&pxc_method=crop&width=1087" },
];

export default function Home() {
  const [paint, setPaint] = useState(0);
  const [activeCar, setActiveCar] = useState(0);
  const [saved, setSaved] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const selectedCar = demoCars[activeCar % demoCars.length];
  const price = useMemo(() => "$" + selectedCar.price.toLocaleString("en-US"), [selectedCar.price]);

  const moveCar = (step: number) => setActiveCar((current) => (current + step + garage.length) % garage.length);

  return (
    <div className="apex-ref-home">
      <section className="ref-hero">
        <div className="ref-hero-photo" />
        <div className="ref-hero-shade" />
        <div className="ref-moon" />
        <div className="ref-hero-content">
          <p className="ref-kicker">// AUTOMOTIVE LIFESTYLE</p>
          <h1>ENGINEERED<br /><i>FOR THE</i><br /><em>OBSESSED.</em></h1>
          <p className="ref-intro">More than a store. A lifestyle for true automotive enthusiasts.<br />Premium cars, iconic brands, and exclusive accessories.</p>
          <div className="ref-hero-actions">
            <Link href="/cars" className="ref-red-button">Explore Collection <ArrowRight size={17} /></Link>
            <Link href="/about" className="ref-video-button"><Play size={14} /> Watch Video <ChevronRight size={17} /></Link>
          </div>
        </div>

        <div className="ref-car-main" aria-label="Featured performance car">
          <Image src={garage[0].image} alt="Black Porsche 911 GT3 RS on a wet track" fill priority unoptimized sizes="(max-width: 900px) 100vw, 72vw" className="ref-main-car-image" style={{ filter: paints[paint].filter }} />
        </div>

        <aside className="ref-color-card">
          <span className="ref-card-title">Choose Color</span>
          <div className="ref-swatches">
            {paints.map((item, index) => <button key={item.name} aria-label={item.name} title={item.name} className={paint === index ? "is-selected" : ""} onClick={() => setPaint(index)} style={{ background: item.color }} />)}
          </div>
          <div className="ref-color-car">
            <Image src={garage[0].image} alt="Porsche color preview" fill unoptimized sizes="220px" style={{ filter: paints[paint].filter }} />
          </div>
          <div className="ref-color-foot"><span>{paints[paint].name}</span><ArrowRight size={16} /></div>
        </aside>

        <div className="ref-garage-carousel">
          <button className="ref-circle-arrow" aria-label="Previous car" onClick={() => moveCar(-1)}><ChevronLeft /></button>
          <div className="ref-garage-items">
            {garage.map((car, index) => <button key={car.name} onClick={() => { setActiveCar(index); setPaint(0); }} className={activeCar === index ? "ref-garage-item active" : "ref-garage-item"}>
              <span className="ref-garage-thumb"><Image src={car.image} alt={car.name} fill unoptimized sizes="220px" style={{ filter: car.filter }} /></span>
              <span className="ref-garage-name">{car.name}</span><b>{car.price}</b>
            </button>)}
          </div>
          <button className="ref-circle-arrow" aria-label="Next car" onClick={() => moveCar(1)}><ChevronRight /></button>
        </div>
        <div className="ref-carousel-dots"><i /><i /><i /></div>
      </section>

      <section className="ref-premium">
        <div className="ref-premium-art"><Image src="/cars/apex-velocity-gt.png" alt="Dark performance car detail" fill sizes="65vw" /></div>
        <div className="ref-premium-copy">
          <span className="ref-section-kicker">// THE APEX EDIT</span>
          <h2>PREMIUM<br />COLLECTION</h2>
          <p>Exclusive selection of the world's most iconic automotive masterpieces.</p>
          <Link href="/products" className="ref-outline-button">View All Collection <ChevronRight size={17} /></Link>
        </div>
        <article className="ref-watch-card">
          <div className="ref-watch-copy"><span>// LIMITED EDITION</span><h3>APEX Heritage<br />Chronograph</h3><p>A tribute to automotive excellence.</p><strong>$12,999 <del>$15,999</del></strong><div className="ref-watch-actions"><Link href="/products?category=motorsport-watches">Add to Cart <ShoppingCart size={14} /></Link><button aria-label="Save watch" onClick={() => setSaved(!saved)}><Heart size={16} fill={saved ? "currentColor" : "none"} /></button></div></div>
          <div className="ref-watch-visual"><div className="ref-watch-strap" /><div className="ref-watch-dial"><span>APEX</span><i /><b>12</b><small>CHRONOGRAPH</small></div></div>
        </article>
        <div className="ref-trust-list"><div><b>🏆</b><span><strong>20+</strong><small>Premium Brands</small></span></div><div><b>◇</b><span><strong>100%</strong><small>Authentic Products</small></span></div><div><b>◉</b><span><strong>24/7</strong><small>Support</small></span></div></div>
      </section>

      <section className="ref-more">
        <div><span className="ref-section-kicker">// CURATED FOR THE DRIVE</span><h2>Objects for the<br /><i>obsessed.</i></h2></div>
        <Link href="/products">Explore all objects <ArrowRight size={16} /></Link>
      </section>

      <footer className="ref-footer"><Link href="/">APEX<span>／</span></Link><p>THE ART OF MOTION. THE PURSUIT OF MORE.</p><div><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/admin">Dashboard</Link></div><small>© 2026 APEX AUTOMOTIVE LIFESTYLE</small></footer>

      <div className="ref-player">
        <button className="ref-player-play" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
        <button className="ref-player-small" aria-label={muted ? "Unmute" : "Volume"} onClick={() => setMuted(!muted)}><Volume2 size={15} /></button>
        <span className="ref-track-name">{playing ? "APEX VIBES" : "APEX VIBES"} <i>—</i> Drive Forever</span>
        <div className={playing ? "ref-wave is-playing" : "ref-wave"}>{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ height: (5 + ((i * 13) % 17)) + "px" }} />)}</div>
        <span className="ref-player-time">00:42 <i>/</i> 03:18</span>
        <button className="ref-player-up" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>⌃</button>
      </div>
    </div>
  );
}
