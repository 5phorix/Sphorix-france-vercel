"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Box, Check, FileText, TrendingUp, TriangleAlert } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

const products = [
  { name: "Café en grains 1 kg", start: 67, step: 3 },
  { name: "Huile d’olive 75 cl", start: 33, step: 5 },
  { name: "Pâtes artisanales 500 g", start: 91, step: 7 },
];

const color = (level: number) => (level > 45 ? "bg-[#0E9150]" : "bg-[#F7930E]");

function Floating({ children, className, delay = 0 }: { children: ReactNode; className: string; delay?: number }) {
  return (
    <motion.div aria-hidden="true" className={`absolute z-10 ${className}`} animate={{ y: [0, -10, 0] }} transition={{ duration: 4, delay, repeat: Infinity, ease: "easeInOut" }}>
      {children}
    </motion.div>
  );
}

/** Ordinateur portable affichant un tableau de bord d'exemple. */
export default function HeroDashboard() {
  const [tick, setTick] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setTick((t) => t + 1), 1800);
    return () => window.clearInterval(timer);
  }, [reduced]);

  const kpis = [
    { label: "Valeur du stock", value: `${(18025 - (tick % 9) * 85).toLocaleString("fr-FR")} €`, Icon: Box, tone: "text-[#1553C9]" },
    { label: "Références", value: String(436 + (tick % 12) * 3), Icon: FileText, tone: "text-[#5B5BE0]" },
    { label: "Écarts à vérifier", value: String(3 + (tick % 4)), Icon: TriangleAlert, tone: "text-[#F59A0B]" },
  ];

  return (
    <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2 }} className="relative mx-auto w-full max-w-xl pb-10 pr-[4.5rem] pt-24 sm:pb-8 sm:pr-24">
      {/* Décor : histogramme et flèche */}
      <svg aria-hidden="true" viewBox="0 0 400 160" fill="none" className="absolute left-6 top-0 w-3/4">
        {[[20, 110], [70, 85], [120, 60]].map(([x, y]) => <rect key={x} x={x} y={y} width="34" height={160 - y} rx="4" fill="#BFD4FB" />)}
        <path d="M40 92C150 90 240 60 320 18" stroke="#2F6BEB" strokeWidth="12" strokeLinecap="round" />
        <path d="M290 10l44-2-18 40z" fill="#2F6BEB" />
      </svg>

      <Floating className="right-0 top-1">
        <span className="flex h-16 w-16 rotate-6 items-center justify-center rounded-2xl bg-white text-[#1553C9] shadow-xl"><TrendingUp className="h-9 w-9" strokeWidth={3} /></span>
      </Floating>

      {/* Écran */}
      <div className="relative rounded-t-2xl bg-[#1B1D27] p-2.5 pt-4 shadow-2xl shadow-[#101B4A]/25">
        <span aria-hidden="true" className="absolute left-1/2 top-1.5 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#4A4E5E]" />
        <div className="rounded-md bg-white p-3 text-[#101B4A] sm:p-4">
          <div className="flex items-center justify-between gap-2 text-sm">
            <strong className="flex items-center gap-2">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#0E9150] motion-safe:animate-pulse" />
              Tableau de bord
            </strong>
          </div>
          <dl className="mt-3 grid grid-cols-3 gap-2">
            {kpis.map(({ label, value, Icon, tone }) => (
              <div key={label} className="rounded-lg bg-[#F1F4FC] p-1.5 sm:p-2">
                <Icon aria-hidden="true" className={`h-5 w-5 ${tone}`} />
                <dd>
                  <motion.span key={value} initial={{ opacity: 0.3, y: 5 }} animate={{ opacity: 1, y: 0 }} className="mt-1 block whitespace-nowrap text-sm font-bold tabular-nums sm:text-lg">{value}</motion.span>
                </dd>
                <dt className="text-xs leading-tight text-[#5D6272]">{label}</dt>
              </div>
            ))}
          </dl>
          <ul className="mt-3 space-y-2.5">
            {products.map((product) => {
              const level = Math.max(8, 100 - ((100 - product.start + tick * product.step) % 92));
              return (
                <li key={product.name}>
                  <div className="flex justify-between gap-2 text-sm"><span>{product.name}</span><span className="tabular-nums">{level} %</span></div>
                  <div className="mt-1 h-2 rounded-full bg-[#E3E6F0]">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${level}%` }} transition={{ duration: 0.8 }} className={`h-full rounded-full ${color(level)}`} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Clavier */}
      <div aria-hidden="true" className="relative -mx-4 h-5 rounded-b-2xl bg-gradient-to-b from-[#D9DCE4] to-[#9CA1AF] shadow-xl sm:-mx-7">
        <span className="absolute left-1/2 top-0 h-2 w-24 -translate-x-1/2 rounded-b-lg bg-[#B4B8C4]" />
      </div>

      <Floating className="-left-3 bottom-0 sm:-left-8" delay={1.2}>
        <span className="block h-16 w-16 rounded-full shadow-xl" style={{ background: "conic-gradient(#FFC426 0 30%, #2F6BEB 30% 100%)" }} />
      </Floating>
      {/* Téléphone Android */}
      <Floating className="-right-2 bottom-0 sm:right-0 sm:-bottom-2" delay={0.6}>
        <div className="w-[5.25rem] rounded-[1.4rem] bg-[#1B1D27] p-1.5 shadow-2xl shadow-[#101B4A]/30 sm:w-28">
          <div className="relative overflow-hidden rounded-[1.1rem] bg-white px-2 pb-2 pt-5 text-[#101B4A]" style={{ fontSize: 11, lineHeight: 1.3 }}>
            <span className="absolute left-1/2 top-1.5 h-2 w-2 -translate-x-1/2 rounded-full bg-[#1B1D27]" />
            <div className="font-bold">À encaisser</div>
            <div className="font-bold text-[#0E9150]">2 500 €</div>
            <div className="mt-2 flex h-12 items-end gap-1 sm:h-16">
              {[45, 70, 55, 85, 65, 100].map((height, i) => (
                <motion.span key={i} initial={{ height: 0 }} animate={{ height: `${height}%` }} transition={{ duration: 0.6, delay: 0.6 + i * 0.1 }} className="flex-1 rounded-t bg-[#2F6BEB]" />
              ))}
            </div>
            <div className="mt-2 flex items-center gap-1 rounded-lg bg-[#E2F3EA] p-1 sm:p-1.5">
              <Check className="h-3.5 w-3.5 shrink-0 text-[#0E9150]" strokeWidth={4} />
              Facture payée
            </div>
            <span className="mx-auto mt-2 block h-1 w-10 rounded-full bg-[#1B1D27]/70" />
          </div>
        </div>
      </Floating>
    </motion.div>
  );
}
