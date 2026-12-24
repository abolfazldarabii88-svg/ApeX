"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { demoCars } from "@/lib/demo-cars";

export function LiveSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const results = query.trim()
    ? demoCars.filter((car) => {
        const haystack = `${car.name} ${car.brand} ${car.tagline} ${car.colors.map((color) => color.name).join(" ")}`.toLowerCase();
        return haystack.includes(query.toLowerCase());
      })
    : demoCars.slice(0, 4);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Search"
        className="rounded-full p-2 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
      >
        <Search size={18} />
      </button>

      {typeof document !== "undefined" && createPortal(
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-md"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ type: "spring", bounce: 0, duration: 0.35 }}
              className="border border-white/15 bg-[#0b0d12]/75 text-white shadow-[inset_0_1px_0_#fff3,0_40px_90px_#000c] backdrop-blur-3xl mx-auto mt-24 w-[min(92vw,720px)] rounded-[2rem] p-6"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center gap-3">
                <Search size={20} className="text-[var(--accent-blue-soft)]" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search cars, colors, brands"
                  className="w-full bg-transparent text-lg outline-none placeholder:text-[var(--text-muted)]"
                />
                <button onClick={() => setOpen(false)} aria-label="Close search" className="rounded-full p-2">
                  <X size={18} />
                </button>
              </div>

              <div className="neon-rule my-5" />

              <div className="max-h-[50vh] space-y-2 overflow-y-auto">
                {results.map((car) => (
                  <Link
                    key={car.id}
                    href={`/cars/${car.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-2xl px-4 py-3 transition-colors hover:bg-white/5"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/cars/${car.slug}.png`} alt="" className="mr-4 h-12 w-20 rounded-xl object-cover" />
                    <div className="flex-1">
                      <p className="font-semibold">{car.name}</p>
                      <p className="text-sm text-[var(--text-secondary)]">{car.brand} · {car.tagline}</p>
                    </div>
                    <span className="text-sm text-[var(--accent-apex)]">${car.price.toLocaleString()}</span>
                  </Link>
                ))}
                {results.length === 0 && (
                  <p className="px-4 py-6 text-[var(--text-secondary)]">No matches. Try another color or brand.</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </>
  );
}