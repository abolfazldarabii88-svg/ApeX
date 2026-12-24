"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Menu, Search, ShoppingCart, Sun, UserRound, X } from "lucide-react";
import { LiveSearch } from "@/components/LiveSearch";

const items = [
  { href: "/", label: "Home" },
  { href: "/cars", label: "Shop" },
  { href: "/products", label: "Collections" },
  { href: "/about", label: "About" },
  { href: "/admin", label: "Dashboard" },
  { href: "/contact", label: "Contact" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="ref-nav">
      <Link href="/" className="ref-logo">APE<span>X</span></Link>
      <nav className="ref-nav-links">
        {items.map((item, index) => <Link key={item.label} href={item.href}>{index === 0 && <span className="ref-home-icon">⌂</span>}{item.label}{(index === 1 || index === 2) && <span className="ref-chevron">⌄</span>}</Link>)}
      </nav>
      <div className="ref-nav-search"><LiveSearch /><span>Search for cars, accessories...</span><kbd>Ctrl K</kbd></div>
      <div className="ref-nav-actions">
        <button aria-label="Appearance"><Sun size={19} /></button>
        <Link href="/wishlist" aria-label="Wishlist"><Heart size={20} /></Link>
        <Link href="/cart" aria-label="Cart"><ShoppingCart size={20} /><i>2</i></Link>
        <Link href="/auth" aria-label="Account" className="ref-avatar"><UserRound size={18} /></Link>
      </div>
      <button className="ref-mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
      {open && <nav className="ref-mobile-links">{items.map(item => <Link key={item.label} href={item.href} onClick={() => setOpen(false)}>{item.label}</Link>)}</nav>}
    </header>
  );
}
