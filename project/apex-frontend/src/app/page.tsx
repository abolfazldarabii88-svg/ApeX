"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Heart, Home, Menu, Pause, Play, Search, ShoppingCart, Sun, UserRound, Volume2, X } from "lucide-react";

const cars = [
  { name: "Porsche 911 GT3 RS", price: "$289,000", image: "/cars/apex-velocity-gt.png", tone: "dark" },
  { name: "BMW M4 Competition", price: "$142,000", image: "/cars/apex-velocity-gt.png", tone: "silver" },
  { name: "Mercedes-AMG GT R", price: "$195,000", image: "/cars/apex-velocity-gt.png", tone: "blue" },
  { name: "Ferrari 296 GTB", price: "$310,000", image: "/cars/apex-velocity-gt.png", tone: "red" },
];
const colors = [{name:"Midnight Black",hex:"#08090c"},{name:"Arctic White",hex:"#f2f2f2"},{name:"Racing Red",hex:"#d7192d"},{name:"Apex Blue",hex:"#1764c7"},{name:"Signal Yellow",hex:"#e9ad19"}];

export default function Home() {
  const [active,setActive]=useState(0), [color,setColor]=useState(0), [liked,setLiked]=useState(false), [playing,setPlaying]=useState(false), [menu,setMenu]=useState(false);
  const next=(n:number)=>setActive(v=>(v+n+cars.length)%cars.length);
  return <div className="apex-ref-home">
    <section className="apex-stage">
      <div className="apex-scene" aria-hidden="true"><div className="scene-sky"/><div className="scene-moon"/><div className="scene-architecture"/><div className="scene-floor"/></div>
      <header className="apex-header">
        <Link href="/" className="apex-brand">APE<span>X</span></Link>
        <nav className="apex-nav">
          <Link className="nav-active" href="/"><Home size={14}/>Home</Link>
          <Link href="/cars">Shop <ChevronDown size={13}/></Link>
          <Link href="/products">Collections <ChevronDown size={13}/></Link>
          <Link href="/about">About</Link><Link href="/admin">Dashboard</Link><Link href="/contact">Contact</Link>
        </nav>
        <div className="apex-search"><Search size={17}/><span>Search for cars, accessories...</span><kbd>Ctrl K</kbd></div>
        <div className="apex-actions"><button aria-label="Theme"><Sun/></button><Link href="/wishlist" aria-label="Wishlist"><Heart/></Link><Link href="/cart" className="cart-action" aria-label="Cart"><ShoppingCart/><i>2</i></Link><Link href="/auth" className="avatar"><UserRound/></Link></div>
        <button className="apex-menu" onClick={()=>setMenu(!menu)} aria-label="Menu">{menu?<X/>:<Menu/>}</button>
        {menu&&<nav className="apex-mobile-menu">{["Home","Shop","Collections","About","Dashboard","Contact"].map((x,i)=><Link key={x} href={["/","/cars","/products","/about","/admin","/contact"][i]} onClick={()=>setMenu(false)}>{x}</Link>)}</nav>}
      </header>
      <div className="apex-hero-copy">
        <p className="eyebrow">// AUTOMOTIVE LIFESTYLE</p>
        <h1>ENGINEERED<br/><i>FOR THE</i><br/><em>OBSESSED.</em></h1>
        <p className="hero-description">More than a store. A lifestyle for true automotive enthusiasts.<br/>Premium cars, iconic brands, and exclusive accessories.</p>
        <div className="hero-ctas"><Link href="/cars" className="btn-red">Explore Collection <ArrowRight size={17}/></Link><Link href="/about" className="btn-glass"><Play size={14}/> Watch Video <ChevronRight size={17}/></Link></div>
      </div>
      <div className="apex-car-visual">
        <div className="car-glow"/>
        <Image src={cars[active].image} alt={cars[active].name} fill priority sizes="(max-width: 800px) 100vw, 65vw" className={"hero-car tone-"+cars[active].tone}/>
        <div className="car-caption"><span>APEX / PERFORMANCE SERIES</span><b>GT · 2026</b></div>
      </div>
      <aside className="color-picker">
        <div className="picker-heading"><span>Choose Color</span><small>01 / 03</small></div>
        <div className="color-dots">{colors.map((c,i)=><button key={c.name} aria-label={c.name} title={c.name} onClick={()=>setColor(i)} className={color===i?"selected":""} style={{background:c.hex}}/>)}</div>
        <div className="picker-car"><Image src="/cars/apex-velocity-gt.png" alt="APEX car preview" fill sizes="190px" className={"tone-"+["dark","silver","red","blue","yellow"][color]}/></div>
        <div className="picker-foot"><span>{colors[color].name}</span><ArrowRight size={16}/></div>
      </aside>
      <div className="carousel-shell">
        <button className="carousel-arrow" aria-label="Previous car" onClick={()=>next(-1)}><ChevronLeft/></button>
        <div className="car-options">{cars.map((car,i)=><button key={car.name} onClick={()=>setActive(i)} className={"car-option "+(active===i?"chosen":"")}>
          <span className="option-image"><Image src={car.image} alt="" fill sizes="220px" className={"tone-"+car.tone}/></span><span>{car.name}</span><b>{car.price}</b>
        </button>)}</div>
        <button className="carousel-arrow" aria-label="Next car" onClick={()=>next(1)}><ChevronRight/></button>
      </div>
      <div className="carousel-progress"><i/><i/><i/></div>
      <span className="stage-index">01 — 04 <b>●</b></span>
    </section>
    <section className="apex-feature">
      <div className="feature-backdrop"><Image src="/cars/apex-velocity-gt.png" alt="" fill sizes="70vw"/></div>
      <div className="feature-intro"><span className="eyebrow red-eyebrow">// CURATED EXCELLENCE</span><h2>PREMIUM<br/>COLLECTION</h2><p>Exclusive selection of the world's most iconic automotive masterpieces.</p><Link href="/products" className="btn-outline">View All Collection <ChevronRight size={17}/></Link></div>
      <article className="watch-feature"><div className="watch-text"><span>// LIMITED EDITION</span><h3>APEX Heritage<br/>Chronograph</h3><p>A tribute to automotive excellence.</p><strong>$12,999 <del>$15,999</del></strong><div><Link href="/products?category=motorsport-watches">Add to Cart <ShoppingCart size={14}/></Link><button onClick={()=>setLiked(!liked)} aria-label="Save watch"><Heart size={16} fill={liked?"currentColor":"none"}/></button></div></div><div className="watch-art"><div className="watch-strap"/><div className="watch-face"><b>APEX</b><i>12</i><span>CHRONOGRAPH</span></div></div></article>
      <div className="trust-items"><div><b>♜</b><span><strong>20+</strong><small>Premium Brands</small></span></div><div><b>◇</b><span><strong>100%</strong><small>Authentic Products</small></span></div><div><b>◉</b><span><strong>24/7</strong><small>Support</small></span></div></div>
    </section>
    <footer className="apex-footer"><Link href="/" className="apex-brand">APE<span>X</span></Link><p>THE ART OF MOTION. THE PURSUIT OF MORE.</p><div><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/admin">Dashboard</Link></div><small>© 2026 APEX AUTOMOTIVE LIFESTYLE</small></footer>
    <div className="apex-audio"><button className="audio-play" onClick={()=>setPlaying(!playing)} aria-label={playing?"Pause":"Play"}>{playing?<Pause size={17}/>:<Play size={17}/>}</button><button className="audio-volume" aria-label="Volume"><Volume2 size={15}/></button><span>Apex Vibes <i>—</i> Drive Forever</span><div className={"audio-wave "+(playing?"active":"")}>{Array.from({length:28},(_,i)=><i key={i} style={{height:(5+(i*7)%17)+"px"}}/>)}</div><button className="audio-top" onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}>⌃</button></div>
  </div>;
}
