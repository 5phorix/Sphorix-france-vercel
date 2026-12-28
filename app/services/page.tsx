import type { Metadata } from "next";
import Link from "next/link";

import PlatformStrip from "@/components/site/PlatformStrip";
import PlanSteps from "@/components/site/PlanSteps";
import ServiceScene from "@/components/site/ServiceScene";
import { contactHref, legalNote, needs } from "@/components/site/content";
import Footer from "@/sections/Footer";
import Navbar from "@/sections/Navbar";

const description = "Pièces rangées, argent suivi, stock juste, outil sur mesure, facture électronique et suivi mensuel de votre gestion.";

export const metadata: Metadata = {
  title: "Services | Sphorix France",
  description,
  alternates: { canonical: "/services" },
  openGraph: { title: "Services | Sphorix France", description, url: "/services", type: "website" },
};

const invoiceSteps = [
  { title: "Faire le point", text: "Vos factures actuelles, vos logiciels et ce qui manque." },
  { title: "Choisir et intégrer", text: "Aide au choix de la plateforme, paramétrage et mentions des factures vérifiées." },
  { title: "Prendre en main", text: "Formation, classement des factures reçues et suivi des premiers envois." },
];

export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <main className="overflow-hidden bg-white text-[#101B4A]">
        <section className="bg-[#FFF9EC] px-4 pb-14 pt-32 text-center sm:px-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Ce que nous faisons <span className="text-[#0B4FE0]">pour vous</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-[#454B5C]">Nous partons de votre besoin, puis nous mettons en place ce qui vous simplifie la gestion.</p>
          </div>
          <nav aria-label="Nos services" className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-3">
            {needs.map((need, i) => (
              <div key={need.title}>
                <a href={`#besoin-${i + 1}`} className={`block rounded-full border-2 bg-white px-4 py-2 text-sm font-semibold ${need.bar}`}>{need.title}</a>
              </div>
            ))}
          </nav>
        </section>

        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          {needs.map((need, i) => (
            <section key={need.title} id={`besoin-${i + 1}`} className="grid scroll-mt-24 items-center gap-8 py-14 lg:grid-cols-2 lg:gap-16">
              <div className={i % 2 ? "lg:order-2" : ""}>
                <ServiceScene index={i} />
              </div>
              <div>
                <h2 className="text-2xl font-bold sm:text-3xl">{need.title}</h2>
                <p className="mt-3 text-lg text-[#454B5C]">{need.intro}</p>
                <ul className="mt-5 space-y-3">
                  {need.items.map((item) => (
                    <li key={item} className={`border-l-4 pl-4 font-medium ${need.bar}`}>{item}</li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>

        <section id="facture-electronique" className="scroll-mt-20 px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
              La facture <span className="text-[#0B4FE0]">électronique</span>
            </h2>
            <p className="mt-3 text-center text-lg text-[#454B5C]">Vous choisissez une plateforme agréée, nous l’intégrons à votre façon de travailler.</p>
            <ol className="mt-8 grid gap-6 lg:grid-cols-3">
              {invoiceSteps.map((step, i) => (
                <li key={step.title} className="border-l-4 border-[#1F2F96] pl-4">
                  <h3 className="text-xl font-bold">{i + 1}. {step.title}</h3>
                  <p className="mt-1 text-[#454B5C]">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="suivi" className="scroll-mt-20 bg-[#FAF8F4] px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
              Notre suivi <span className="text-[#0B4FE0]">mensuel</span>
            </h2>
            <p className="mt-3 text-center text-lg text-[#454B5C]">Avec la plateforme que vous utilisez déjà.</p>
            <PlatformStrip />
            <PlanSteps />
          </div>
        </section>

        <section className="px-4 py-14 text-center sm:px-6">
          <Link href={contactHref} className="inline-block rounded-lg bg-[#1F2F96] px-8 py-3.5 font-semibold text-white hover:bg-[#17247A]">Demander un devis</Link>
          <p className="mx-auto mt-8 max-w-3xl text-sm text-[#5D6272]">{legalNote}</p>
        </section>
      </main>
      <Footer />
    </>
  );
}
