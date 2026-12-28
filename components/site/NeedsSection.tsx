import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import Reveal from "@/components/site/Reveal";
import { needs } from "@/components/site/content";

// Même ordre que `needs`.
const styles = [
  { image: "/images/besoins/papiers.png", card: "bg-[#EFF7F2] border-[#CDE8D7]", bar: "bg-[#12A15A]", circle: "bg-[#CBE9D8]" },
  { image: "/images/besoins/argent.png", card: "bg-[#F1EFFC] border-[#DAD3F5]", bar: "bg-[#7B55D8]", circle: "bg-[#DDD4F7]" },
  { image: "/images/besoins/stock.png", card: "bg-[#FEF5E8] border-[#FBE3C0]", bar: "bg-[#F59A0B]", circle: "bg-[#FCDFB4]" },
  { image: "/images/besoins/outil.png", card: "bg-[#FEEEEA] border-[#F9D3CD]", bar: "bg-[#F2544E]", circle: "bg-[#FBD0CB]" },
];

function Sparks({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 70" fill="none" stroke="#FFC426" strokeWidth="6" strokeLinecap="round" className={className}>
      <path d="M8 26 14 6M22 40 45 24M28 58l27 4" />
    </svg>
  );
}

export default function NeedsSection() {
  return (
    <section className="relative overflow-hidden bg-[#F9FAFD] px-4 py-16 text-[#101B4A] sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-56 h-96 w-[34rem] rounded-full bg-[#E3EEFD]/70" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-32 h-[28rem] w-[28rem] rounded-full border-[3rem] border-[#DCE9FD]/70" />

      <div className="relative mx-auto max-w-6xl">
        <Reveal className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            De quoi avez-vous{" "}
            <span className="relative inline-block text-[#0B4FE0]">
              besoin
              <svg aria-hidden="true" viewBox="0 0 200 16" preserveAspectRatio="none" fill="none" className="absolute -bottom-2 left-0 h-3 w-[112%]">
                <path d="M4 12C60 3 130 2 196 9" stroke="#FFC426" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </span>{" "}
            ?<Sparks className="ml-3 hidden h-12 w-10 align-top sm:inline-block" />
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {needs.map((need, i) => {
            const style = styles[i];
            return (
              <Reveal key={need.title} delay={i * 0.1}>
                <Link href="/services" className={`group flex h-full items-center gap-4 rounded-3xl border p-4 shadow-md shadow-[#101B4A]/5 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl sm:p-5 ${style.card}`}>
                  <Image src={style.image} alt="" width={218} height={174} className="h-auto w-20 shrink-0 transition-transform duration-300 group-hover:scale-110 sm:w-32 lg:w-24 xl:w-32" />
                  <span aria-hidden="true" className={`w-1 self-stretch rounded-full ${style.bar}`} />
                  <span className="min-w-0 flex-1">
                    <strong className="block text-lg leading-snug">{need.title}</strong>
                    <span className="mt-1 block text-[#3B4468]">{need.short}</span>
                  </span>
                  <span aria-hidden="true" className={`hidden h-12 w-12 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-1.5 sm:flex ${style.circle}`}>
                    <ArrowRight className="h-6 w-6" />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>

      </div>
    </section>
  );
}
