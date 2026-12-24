"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { LiveSearch } from "@/components/LiveSearch";
import { Heart, Menu, ShoppingBag, User, X } from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/cars", label: "The machines" },
  { href: "/products", label: "Objects" },
  { href: "/products?category=motorsport-watches", label: "Watches" },
  { href: "/products?category=carbon-fiber", label: "Carbon" },
  { href: "/products?category=racing-equipment", label: "Racing" },
  { href: "/orders", label: "Orders" },
  { href: "/about", label: "Atelier" },
];

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed left-1/2 top-4 z-50 w-[calc(100%-2rem)] max-w-[1440px] -translate-x-1/2 rounded-full glass border border-white/[0.10] shadow-[0_18px_70px_rgba(0,0,0,.42)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link
          href="/"
          className="group flex items-center gap-2 text-xl font-bold tracking-[0.16em] text-[var(--text-primary)]"
        >
          <span className="relative">APEX<span className="absolute -bottom-1 left-0 h-[2px] w-0 bg-[var(--accent-neon)] transition-all duration-300 group-hover:w-full" /></span>
          <span className="hidden text-[9px] font-medium tracking-[.28em] text-[var(--text-muted)] xl:inline">MOTORING ATELIER</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[var(--accent-neon)] after:transition-all hover:text-[var(--text-primary)] hover:after:w-full"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <LiveSearch />
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="hidden rounded-full p-2 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] sm:block"
          >
            <Heart size={18} />
          </Link>
          <Link
            href="/cart"
            aria-label="Cart"
            className="relative rounded-full p-2 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ShoppingBag size={18} />
          </Link>
          <Link
            href="/auth"
            aria-label="Account"
            className="hidden rounded-full p-2 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] sm:block"
          >
            <User size={18} />
          </Link>
          <Link
            href="/admin"
            className="hidden rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] sm:inline-flex"
          >
            Admin
          </Link>
          <button
            aria-label="Menu"
            className="rounded-full p-2 text-[var(--text-secondary)] md:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0, duration: 0.3 }}
          className="absolute left-0 right-0 top-[calc(100%+10px)] rounded-[1.6rem] border border-white/10 bg-[#080b11]/95 shadow-[0_24px_70px_rgba(0,0,0,.55)] backdrop-blur-3xl md:hidden"
        >
          <nav className="flex flex-col gap-1 px-6 py-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="py-2 text-sm font-medium text-[var(--text-secondary)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </motion.div>
      )}
    </header>
  );
}