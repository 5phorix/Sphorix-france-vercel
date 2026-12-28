"use client";

import { motion } from "framer-motion";

const NAVY = "#101B4A";

export type Look = {
  skin: string;
  hair: string;
  shirt: string;
  back: string;
  prop: "box" | "laptop" | "binder" | "phone";
  glasses?: boolean;
  longHair?: boolean;
};

/** Personnage en buste : il respire, cligne des yeux et présente son objet. */
export default function Character({ look, delay = 0, className }: { look: Look; delay?: number; className: string }) {
  const { skin, hair, shirt, back, prop, glasses, longHair } = look;
  return (
    <svg aria-hidden="true" viewBox="0 0 160 160" className={className}>
      <circle cx="80" cy="80" r="78" fill={back} />
      <motion.g animate={{ y: [0, -3, 0] }} transition={{ duration: 3, delay, repeat: Infinity, ease: "easeInOut" }}>
        {longHair && <path d="M50 62c0-42 60-42 60 0v36H50z" fill={hair} />}
        <path d="M36 146c2-36 20-48 44-48s42 12 44 48a78 78 0 01-88 0z" fill={shirt} />
        <path d="M70 90h20v12a10 10 0 01-20 0z" fill={skin} />
        <circle cx="80" cy="68" r="28" fill={skin} />
        <path d="M51 66c-3-24 12-38 29-38s33 14 29 38c-6-14-12-18-18-22-9 10-24 15-40 22z" fill={hair} />
        <motion.g style={{ transformBox: "fill-box", transformOrigin: "center" }} animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 4, delay, times: [0, 0.92, 0.96, 1], repeat: Infinity }}>
          <circle cx="70" cy="68" r="3" fill={NAVY} />
          <circle cx="90" cy="68" r="3" fill={NAVY} />
        </motion.g>
        {glasses && <path d="M61 68a9 9 0 1018 0 9 9 0 10-18 0M81 68a9 9 0 1018 0 9 9 0 10-18 0M79 68h2" fill="none" stroke={NAVY} strokeWidth="2" />}
        <path d="M70 80q10 9 20 0" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />

        <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 2.2, delay: delay + 0.4, repeat: Infinity, ease: "easeInOut" }}>
          {prop === "box" && (
            <>
              <rect x="56" y="112" width="48" height="32" rx="4" fill="#D89B5B" />
              <path d="M56 122h48M80 112v32" stroke="#B57A3C" strokeWidth="4" />
            </>
          )}
          {prop === "laptop" && (
            <>
              <rect x="50" y="108" width="60" height="36" rx="5" fill="#E7ECF8" stroke={NAVY} strokeWidth="3" />
              <path d="M62 134l10-10 9 6 17-15" fill="none" stroke="#0E9150" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M42 147h76" stroke={NAVY} strokeWidth="6" strokeLinecap="round" />
            </>
          )}
          {prop === "binder" && (
            <>
              <rect x="60" y="108" width="40" height="40" rx="4" fill="#1E7A52" />
              <rect x="68" y="116" width="24" height="9" rx="2" fill="#fff" />
            </>
          )}
          {prop === "phone" && (
            <>
              <rect x="66" y="106" width="28" height="42" rx="6" fill={NAVY} />
              <rect x="70" y="112" width="20" height="28" rx="2" fill="#9CC3F7" />
            </>
          )}
          <circle cx={prop === "laptop" ? 48 : 56} cy="132" r="7" fill={skin} />
          <circle cx={prop === "laptop" ? 112 : 104} cy="132" r="7" fill={skin} />
        </motion.g>
      </motion.g>
    </svg>
  );
}
