"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Send } from "lucide-react";
import type { ReactNode } from "react";

const BLUE = "#1F2F96";
const pivot = { transformBox: "fill-box", transformOrigin: "center" } as const;
const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: "easeInOut" as const });

/** Deux bulles qui se répondent. */
function Talk() {
  return (
    <>
      <motion.g style={pivot} animate={{ scale: [1, 1.08, 1] }} transition={loop(2.4)}>
        <path d="M14 24h46a8 8 0 018 8v22a8 8 0 01-8 8H36l-14 12V62h-8a8 8 0 01-8-8V32a8 8 0 018-8z" fill="#2F6BEB" />
        {[24, 37, 50].map((cx, i) => (
          <motion.circle key={cx} cx={cx} cy="43" r="4" fill="#fff" animate={{ opacity: [0.3, 1, 0.3] }} transition={loop(1.2, i * 0.25)} />
        ))}
      </motion.g>
      <motion.g style={pivot} animate={{ scale: [1, 1.1, 1] }} transition={loop(2.4, 1.2)}>
        <path d="M60 50h30a8 8 0 018 8v16a8 8 0 01-8 8h-4v10L74 82H60a8 8 0 01-8-8V58a8 8 0 018-8z" fill="#FFC426" />
      </motion.g>
    </>
  );
}

/** Une loupe qui parcourt un document. */
function Inspect() {
  return (
    <>
      <rect x="22" y="14" width="52" height="70" rx="7" fill="#fff" stroke="#BFD4FB" strokeWidth="3" />
      {[30, 44, 58, 70].map((y) => <path key={y} d={`M32 ${y}h32`} stroke="#9CC3F7" strokeWidth="5" strokeLinecap="round" />)}
      <motion.g animate={{ x: [-6, 16, -2, -6], y: [-8, 2, 18, -8] }} transition={loop(4)}>
        <circle cx="56" cy="50" r="18" fill="#FFF1D2" fillOpacity="0.65" stroke={BLUE} strokeWidth="6" />
        <path d="M69 63l17 17" stroke={BLUE} strokeWidth="9" strokeLinecap="round" />
      </motion.g>
    </>
  );
}

function Gear({ cx, cy, r, color, turn, duration }: { cx: number; cy: number; r: number; color: string; turn: number; duration: number }) {
  return (
    <motion.g style={pivot} animate={{ rotate: turn }} transition={{ duration, repeat: Infinity, ease: "linear" }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="9" strokeDasharray={`${(Math.PI * r) / 8} ${(Math.PI * r) / 8}`} />
      <circle cx={cx} cy={cy} r={r - 6} fill={color} />
      <circle cx={cx} cy={cy} r={r / 3} fill="#fff" />
    </motion.g>
  );
}

/** Des engrenages qui s'entraînent. */
function Build() {
  return (
    <>
      <Gear cx={40} cy={44} r={24} color="#1F2F96" turn={360} duration={6} />
      <Gear cx={72} cy={70} r={16} color="#F59A0B" turn={-360} duration={4} />
    </>
  );
}

/** Une courbe qui se trace et un point qui pulse. */
function Follow() {
  return (
    <>
      <path d="M16 14v68h70" stroke="#C9CEE0" strokeWidth="5" fill="none" strokeLinecap="round" />
      <motion.path d="M22 70l18-18 14 10 28-36" stroke="#0E9150" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" animate={{ pathLength: [0, 1, 1], opacity: [0.4, 1, 1] }} transition={{ duration: 3, times: [0, 0.6, 1], repeat: Infinity }} />
      <motion.circle cx="82" cy="26" r="9" fill="#FFC426" style={pivot} animate={{ scale: [0, 0, 1.4, 1] }} transition={{ duration: 3, times: [0, 0.55, 0.75, 1], repeat: Infinity }} />
    </>
  );
}

const steps: { title: string; text: string; drawing: ReactNode }[] = [
  { title: "Échanger", text: "Vous décrivez votre activité et ce qui vous ferait gagner du temps.", drawing: <Talk /> },
  { title: "Faire le point", text: "Vos pièces, vos outils et vos priorités, puis un devis.", drawing: <Inspect /> },
  { title: "Mettre en place", text: "Organisation des données et prise en main de votre outil, existant ou sur mesure.", drawing: <Build /> },
  { title: "Suivre", text: "Des chiffres à jour et un point régulier avec vous.", drawing: <Follow /> },
];

export default function MethodSection() {
  const reduced = useReducedMotion();

  return (
    <section id="methode" className="bg-white px-4 py-20 text-[#101B4A] sm:px-6">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
          Notre méthode en <span className="text-[#0B4FE0]">4 temps</span>
        </h2>

        <div className="relative mt-14">
          {/* Parcours : visible quand les quatre étapes sont côte à côte */}
          <div aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-16 hidden lg:block">
            <motion.div className="h-1 origin-left border-t-4 border-dashed border-[#BFD4FB]" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.6 }} />
            {!reduced && (
              <motion.span className="absolute -top-24 z-10 text-[#F59A0B]" animate={{ left: ["0%", "33%", "33%", "66%", "66%", "100%"], opacity: [1, 1, 1, 1, 1, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}>
                <Send className="h-7 w-7 rotate-45 fill-[#FFC426]" />
              </motion.span>
            )}
          </div>

          <ol className="relative grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map((step, i) => (
              <motion.li key={step.title} className="text-center" initial={{ opacity: 0, scale: 0.85 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.5, delay: i * 0.35 }}>
                <div className="relative mx-auto h-32 w-32">
                  <span className="flex h-full w-full items-center justify-center rounded-full bg-[#EEF4FE] ring-8 ring-white">
                    <svg aria-hidden="true" viewBox="0 0 104 104" className="h-24 w-24">{step.drawing}</svg>
                  </span>
                  <span className="absolute -right-1 top-0 flex h-9 w-9 items-center justify-center rounded-full bg-[#1F2F96] text-sm font-bold text-white">{i + 1}</span>
                </div>
                <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                <p className="mx-auto mt-2 max-w-64 text-[#3B4468]">{step.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
