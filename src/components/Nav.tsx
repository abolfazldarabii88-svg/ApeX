"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";
import { LiveSearch } from "@/components/LiveSearch";
import { Heart, Menu, ShoppingBag, User, X } from "lucide-react";
import { useState } from "react";

const items = [
  ["/", "Home"], ["/cars", "Cars"], ["/products", "Shop"], ["/about", "About"],
  ["/orders", "Orders"], ["/admin", "Dashboard"], ["/contact", "Contact"],
];
const icons = [["/wishlist", "Wishlist", Heart], ["/cart", "Cart", ShoppingBag], ["/auth", "Account", User]] as const;

export function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const links = items.map(([href, label]) => {
    const active = href === "/" ? path === "/" : path.startsWith(href);
    return (
      <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
        className={`relative rounded-full px-4 py-2 text-sm ${active ? "text-white" : "text-white/60 hover:text-white"}`}>
        {active && <motion.span layoutId="nav-pill" transition={{ type: "spring", duration: 0.35, bounce: 0.15 }} className="absolute inset-0 rounded-full border border-white/20 bg-white/10 shadow-[inset_0_1px_0_#fff4]" />}
        <span className="relative">{label}</span>
      </Link>
    );
  });

  return (
    <MotionConfig reducedMotion="user">
      <header dir="ltr" className="fixed inset-x-3 top-3 z-50 mx-auto max-w-[1440px] rounded-full border border-white/15 bg-black/40 shadow-[inset_0_1px_0_#fff3,0_18px_60px_#000a] backdrop-blur-2xl">
        <div className="flex h-16 items-center justify-between gap-3 px-5">
          <Link href="/" className="text-2xl font-black italic tracking-widest text-white">APE<span className="text-[#ff2434]">X</span></Link>
          <nav className="hidden items-center lg:flex">{links}</nav>
          <div className="flex items-center gap-1 text-white">
            <LiveSearch />
            {icons.map(([href, label, Icon]) => (
              <Link key={href} href={href} aria-label={label} className="rounded-full p-2 hover:bg-white/10 active:scale-95"><Icon size={18} /></Link>
            ))}
            <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-full p-2 lg:hidden">{open ? <X size={18} /> : <Menu size={18} />}</button>
          </div>
        </div>
        {open && <nav className="absolute inset-x-0 top-[calc(100%+8px)] flex flex-col rounded-3xl border border-white/15 bg-[#080a0f]/95 p-3 backdrop-blur-2xl lg:hidden">{links}</nav>}
      </header>
    </MotionConfig>
  );
}
