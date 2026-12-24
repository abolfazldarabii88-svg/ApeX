"use client";

import { motion } from "framer-motion";

export function SportCar({ color, className = "" }: { color: string; className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 720 300"
      className={className}
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", bounce: 0, duration: 0.65 }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={color} />
          <stop offset="55%" stopColor="#0a0f16" />
          <stop offset="100%" stopColor={color} stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.04)" />
        </linearGradient>
        <filter id="carShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="28" stdDeviation="24" floodColor="#000000" floodOpacity="0.55" />
        </filter>
      </defs>

      <ellipse cx="360" cy="255" rx="250" ry="24" fill="rgba(0,0,0,0.55)" />

      <g filter="url(#carShadow)">
        <path
          d="M 92 214 C 138 148, 232 112, 336 108 L 438 90 C 484 82, 540 98, 576 136 L 632 172 C 662 194, 664 220, 646 236 L 92 236 Z"
          fill="url(#body)"
          stroke={color}
          strokeWidth="2"
        />
        <path
          d="M 272 108 L 332 72 L 458 78 L 522 132 L 438 136 L 332 130 Z"
          fill="url(#glass)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.5"
        />
        <path
          d="M 108 196 C 220 174, 400 170, 612 194"
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1.5"
        />
        <path
          d="M 98 218 C 230 198, 420 196, 636 218"
          fill="none"
          stroke="#ff2e88"
          strokeWidth="2.5"
          opacity="0.85"
        />
      </g>

      <g>
        <circle cx="172" cy="242" r="52" fill="#05070a" stroke={color} strokeWidth="2.5" />
        <circle cx="172" cy="242" r="28" fill="none" stroke="#7aa2ff" strokeWidth="1.5" opacity="0.75" />
        <circle cx="172" cy="242" r="10" fill="#ff2e88" />
        <circle cx="556" cy="242" r="52" fill="#05070a" stroke={color} strokeWidth="2.5" />
        <circle cx="556" cy="242" r="28" fill="none" stroke="#7aa2ff" strokeWidth="1.5" opacity="0.75" />
        <circle cx="556" cy="242" r="10" fill="#ff2e88" />
      </g>

      <ellipse cx="626" cy="182" rx="16" ry="7" fill="#7aa2ff" opacity="0.9" />
      <ellipse cx="100" cy="194" rx="14" ry="6" fill="#ff2e88" opacity="0.85" />
    </motion.svg>
  );
}