"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BarChart3, FileText, MessageCircle, type LucideIcon } from "lucide-react";
import { legalNote } from "@/components/site/content";
import Character, { type Look } from "@/components/site/Character";
import Reveal from "@/components/site/Reveal";

type Flow = { label: string; Icon: LucideIcon; color: string };

/** Échange dans les deux sens : horizontal sur grand écran, vertical sur mobile. */
function Link2({ go, back, className }: { go: Flow; back: Flow; className: string }) {
  const reduced = useReducedMotion();
  return (
    <div className={className}>
      {[go, back].map(({ label, Icon, color }, i) => {
        const path = i === 0 ? ["0%", "85%"] : ["85%", "0%"];
        const transition = { duration: 2.6, delay: i * 1.3, repeat: Infinity, repeatDelay: 0.4, ease: "easeInOut" as const };
        return (
          <div key={label} className="hidden lg:block">
            <p className="text-center text-sm font-semibold" style={{ color }}>{i === 0 ? `${label} →` : `← ${label}`}</p>
            <div className="relative my-2 h-7">
              <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-[#C9CEE0]" />
              {!reduced && (
                <motion.span className="absolute top-0 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow" initial={{ left: path[0] }} animate={{ left: path }} transition={transition}>
                  <Icon aria-hidden="true" className="h-4 w-4" style={{ color }} />
                </motion.span>
              )}
            </div>
          </div>
        );
      })}

      <div className="flex flex-col items-center gap-1 py-3 text-center lg:hidden">
        <p className="text-sm font-semibold" style={{ color: go.color }}>↓ {go.label}</p>
        <div className="relative h-12 w-7">
          <span className="absolute inset-y-0 left-1/2 border-l-2 border-dashed border-[#C9CEE0]" />
          {!reduced && (
            <motion.span className="absolute left-0 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow" animate={{ top: ["0%", "45%", "0%"] }} transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}>
              <go.Icon aria-hidden="true" className="h-4 w-4" style={{ color: go.color }} />
            </motion.span>
          )}
        </div>
        <p className="text-sm font-semibold" style={{ color: back.color }}>↑ {back.label}</p>
      </div>
    </div>
  );
}

function Actor({ name, text, look, delay, className, main }: { name: string; text: string; look: Look; delay: number; className: string; main?: boolean }) {
  return (
    <Reveal delay={delay / 4} className={`text-center ${className}`}>
      <Character look={look} delay={delay} className={`mx-auto ${main ? "h-48 w-48 drop-shadow-xl" : "h-32 w-32"}`} />
      <h3 className={`mt-3 font-bold ${main ? "text-2xl text-[#1F2F96]" : "text-lg"}`}>{name}</h3>
      <p className="mx-auto mt-1 max-w-52 text-sm text-[#454B5C]">{text}</p>
    </Reveal>
  );
}

const blue = "#1F2F96";
const green = "#1E7A52";
const orange = "#B76E00";

export default function RoleSection() {
  return (
    <section id="role" className="px-4 py-20 text-[#101B4A] sm:px-6">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
          Notre rôle <span className="text-[#0B4FE0]">à vos côtés</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-lg text-[#454B5C]">
          Nous faisons le lien entre vous et votre cabinet comptable.
        </p>

        <div className="mt-12 grid items-center gap-x-3 lg:grid-cols-[1fr_1.2fr_1.2fr_1.2fr_1fr]">
          <Actor name="Vous" text="Vous restez concentré sur votre métier." delay={0} className="" look={{ skin: "#F2C29B", hair: "#5A3825", shirt: "#F59A0B", back: "#FFF1D2", prop: "box" }} />
          <Link2 className="" go={{ label: "Vos pièces", Icon: FileText, color: orange }} back={{ label: "Des chiffres clairs", Icon: BarChart3, color: blue }} />
          <Actor main name="Sphorix France" text="Nous organisons et préparons vos données." delay={0.6} className="" look={{ skin: "#D9A077", hair: "#1F1A24", shirt: blue, back: "#DCE7FD", prop: "laptop", longHair: true }} />
          <Link2 className="" go={{ label: "Dossier classé", Icon: FileText, color: green }} back={{ label: "Ses demandes", Icon: MessageCircle, color: green }} />
          <Actor name="Votre cabinet comptable" text="Il tient vos comptes et vos déclarations." delay={1.2} className="" look={{ skin: "#F6D0B1", hair: "#8A8F9C", shirt: "#2F3A55", back: "#DFF3E8", prop: "binder", glasses: true }} />
        </div>

        <p className="mx-auto mt-12 max-w-3xl text-center text-sm text-[#5D6272]">{legalNote}</p>
      </div>
    </section>
  );
}
