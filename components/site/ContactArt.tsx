"use client";

import { motion } from "framer-motion";
import Character from "@/components/site/Character";

const client = { skin: "#F2C29B", hair: "#5A3825", shirt: "#F59A0B", back: "#FFF1D2", prop: "box" } as const;
const sphorix = { skin: "#D9A077", hair: "#1F1A24", shirt: "#1F2F96", back: "#DCE7FD", prop: "laptop", longHair: true } as const;

/** Bulle de dialogue qui apparaît à tour de rôle. */
function Bubble({ text, delay, className }: { text: string; delay: number; className: string }) {
  return (
    <motion.span
      className={`rounded-2xl px-4 py-2.5 font-semibold shadow-sm ${className}`}
      animate={{ opacity: [0, 1, 1, 0], scale: [0.7, 1, 1, 0.9] }}
      transition={{ duration: 6, delay, times: [0, 0.08, 0.45, 0.5], repeat: Infinity }}
    >
      {text}
    </motion.span>
  );
}

export default function ContactArt() {
  return (
    <div aria-hidden="true" className="mx-auto mt-6 flex w-full max-w-md flex-col gap-3 rounded-3xl bg-[#FFF9EC] p-5 lg:mt-10 lg:p-7">
      <div className="flex items-center gap-3">
        <Character look={client} className="h-20 w-20 shrink-0 lg:h-32 lg:w-32" />
        <Bubble text="Mes papiers s’accumulent…" delay={0} className="bg-white" />
      </div>
      <div className="flex items-center justify-end gap-3">
        <Bubble text="Voyons cela ensemble !" delay={3} className="bg-[#1F2F96] text-white" />
        <Character look={sphorix} delay={0.6} className="h-20 w-20 shrink-0 lg:h-32 lg:w-32" />
      </div>
    </div>
  );
}
