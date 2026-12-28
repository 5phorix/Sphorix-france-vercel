"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const DURATION = 5000;
const INK = "#101B4A";
const pivot = { transformBox: "fill-box", transformOrigin: "center" } as const;

const scenes = [
  { title: "Nous rangeons vos pièces", text: "Chaque facture est classée, et les pièces manquantes sont signalées." },
  { title: "Nous suivons qui vous doit quoi", text: "Les échéances sont surveillées et les relances préparées à temps." },
  { title: "Vous voyez ce qu’il vous reste", text: "Une vue claire pour décider sereinement." },
];

/** Personnage derrière son bureau ; il sourit davantage à la dernière scène. */
function Character({ happy }: { happy: boolean }) {
  return (
    <motion.g animate={{ y: [0, -4, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
      <path d="M62 262c0-52 24-78 62-78s62 26 62 78z" fill="#1F2F96" />
      <path d="M106 186l18 22 18-22z" fill="#fff" />
      <rect x="113" y="164" width="22" height="24" rx="9" fill="#E9A77C" />
      <circle cx="124" cy="132" r="42" fill="#F5BD92" />
      <path d="M82 128c-4-34 20-52 46-50 26 1 42 18 38 46-12-4-22-14-28-24-12 16-32 26-56 28z" fill={INK} />
      {[108, 140].map((x) => (
        <motion.ellipse key={x} cx={x} cy="134" rx="4" ry="5" fill={INK} style={pivot} animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 3.5, times: [0, 0.9, 0.95, 1], repeat: Infinity }} />
      ))}
      <circle cx="98" cy="149" r="6" fill="#F28B82" opacity="0.5" />
      <circle cx="150" cy="149" r="6" fill="#F28B82" opacity="0.5" />
      {happy ? <path d="M108 150q16 20 32 0z" fill={INK} /> : <path d="M111 153q13 10 26 0" stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none" />}
    </motion.g>
  );
}

function Papers() {
  return (
    <g>
      <path d="M270 150h52l14 16h84a8 8 0 018 8v80h-166v-96a8 8 0 018-8z" fill="#1553C9" />
      {[0, 1, 2].map((i) => (
        <motion.g key={i} initial={{ x: -150, y: -50 - i * 14, rotate: -35, opacity: 0 }} animate={{ x: [-150, -40, 0], y: [-50 - i * 14, -110, 20], rotate: [-35, 10, 0], opacity: [0, 1, 1] }} transition={{ duration: 1.3, delay: i * 0.55, repeat: Infinity, repeatDelay: 1.2 }} style={pivot}>
          <rect x={300 + i * 22} y="128" width="56" height="72" rx="6" fill="#fff" stroke="#BFD4FB" strokeWidth="2" />
          {[144, 158, 172].map((y) => <path key={y} d={`M${311 + i * 22} ${y}h34`} stroke="#2F6BEB" strokeWidth="5" strokeLinecap="round" />)}
        </motion.g>
      ))}
      <path d="M254 186h182l-10 74a8 8 0 01-8 6h-146a8 8 0 01-8-6z" fill="#2F6BEB" />
      <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.8, type: "spring" }} style={pivot}>
        <circle cx="420" cy="180" r="28" fill="#0E9150" />
        <path d="M408 181l9 9 16-18" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </g>
  );
}

function Invoices() {
  return (
    <g>
      <rect x="250" y="86" width="150" height="180" rx="14" fill="#fff" stroke="#DAD3F5" strokeWidth="3" />
      <rect x="268" y="106" width="70" height="12" rx="6" fill="#7B55D8" />
      {[140, 162, 184].map((y) => (
        <g key={y}>
          <path d={`M270 ${y}h66`} stroke="#C9CEE0" strokeWidth="7" strokeLinecap="round" />
          <path d={`M356 ${y}h24`} stroke={INK} strokeWidth="7" strokeLinecap="round" />
        </g>
      ))}
      <motion.g initial={{ scale: 3, opacity: 0, rotate: -12 }} animate={{ scale: 1, opacity: 1, rotate: -12 }} transition={{ delay: 1.8, type: "spring", stiffness: 180 }} style={pivot}>
        <rect x="277" y="208" width="96" height="38" rx="8" fill="#fff" stroke="#0E9150" strokeWidth="5" />
        <text x="325" y="234" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0E9150">PAYÉE</text>
      </motion.g>
      <motion.g animate={{ rotate: [0, -18, 16, -12, 8, 0] }} transition={{ duration: 1, delay: 0.4, repeat: Infinity, repeatDelay: 1.4 }} style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }}>
        <path d="M428 92c-18 0-26 14-26 30v18l-8 10h68l-8-10v-18c0-16-8-30-26-30z" fill="#FFC426" />
        <circle cx="428" cy="156" r="8" fill="#F59A0B" />
      </motion.g>
    </g>
  );
}

function Balance() {
  return (
    <g>
      <rect x="232" y="78" width="220" height="188" rx="16" fill="#fff" stroke="#CDE8D7" strokeWidth="3" />
      <text x="252" y="108" fontSize="15" fill="#5D6272">Il vous reste</text>
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>
        <text x="252" y="140" fontSize="28" fontWeight="800" fill="#0E9150">6 200 €</text>
      </motion.g>
      {[34, 52, 44, 68, 92].map((h, i) => (
        <motion.rect key={h} x={254 + i * 36} width="24" rx="5" fill={i === 4 ? "#0E9150" : "#9CC3F7"} initial={{ height: 0, y: 248 }} animate={{ height: h, y: 248 - h }} transition={{ delay: 0.2 + i * 0.2, type: "spring" }} />
      ))}
      {[[212, 100], [462, 70], [208, 190]].map(([x, y], i) => (
        <motion.path key={x} d={`M${x} ${y - 14}l4 10 10 4-10 4-4 10-4-10-10-4 10-4z`} fill="#FFC426" style={pivot} animate={{ scale: [0, 1.2, 0], rotate: [0, 90, 180] }} transition={{ duration: 1.8, delay: 1 + i * 0.4, repeat: Infinity }} />
      ))}
    </g>
  );
}

export default function SuiviDemo() {
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  const Scene = [Papers, Invoices, Balance][step];

  useEffect(() => {
    if (reduced) return;
    const timer = window.setTimeout(() => setStep((s) => (s + 1) % scenes.length), DURATION);
    return () => window.clearTimeout(timer);
  }, [step, reduced]);

  return (
    <section id="demo-suivi" className="bg-white px-4 py-20 text-[#101B4A] sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
          Notre suivi <span className="text-[#0B4FE0]">mensuel</span>
        </h2>
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div className="overflow-hidden rounded-3xl bg-[#EEF4FE]">
            <svg viewBox="0 0 480 320" className="h-auto w-full" role="img" aria-label={scenes[step].title}>
              <circle cx="400" cy="40" r="90" fill="#DCE8FD" />
              <circle cx="40" cy="70" r="46" fill="#FFF1D2" />
              <Character happy={step === 2} />
              <AnimatePresence mode="wait">
                <motion.g key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.35 }}>
                  <Scene />
                </motion.g>
              </AnimatePresence>
              <rect x="24" y="260" width="432" height="16" rx="8" fill="#F59A0B" />
              <path d="M56 276v40M424 276v40" stroke="#C97808" strokeWidth="12" />
            </svg>
          </div>

          <div>
            <ol className="space-y-2">
              {scenes.map((scene, i) => (
                <li key={scene.title}>
                  <button type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined} className={`flex w-full gap-4 rounded-2xl p-4 text-left transition ${i === step ? "bg-[#EEF4FE]" : "hover:bg-[#F7F9FE]"}`}>
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${i === step ? "bg-[#0B4FE0] text-white" : "bg-[#E3E6F0]"}`}>{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <strong className="block text-lg leading-snug">{scene.title}</strong>
                      <span className="mt-1 block text-[#3B4468]">{scene.text}</span>
                      <span aria-hidden="true" className="mt-3 block h-1 overflow-hidden rounded-full bg-[#DCE1F0]">
                        {i === step && !reduced && (
                          <motion.span key={step} className="block h-full origin-left bg-[#FFC426]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: DURATION / 1000, ease: "linear" }} />
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <Link href="/services#suivi" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1F2F96] px-6 py-3 font-semibold text-white transition hover:bg-[#17247A]">
              Découvrir les formules
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
