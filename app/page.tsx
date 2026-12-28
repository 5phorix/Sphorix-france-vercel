import type { Metadata } from "next";
import Link from "next/link";

import MethodSection from "@/components/site/MethodSection";
import RoleSection from "@/components/site/RoleSection";
import SuiviDemo from "@/components/site/SuiviDemo";
import NeedsSection from "@/components/site/NeedsSection";
import HeroDashboard from "@/components/site/HeroDashboard";
import Reveal from "@/components/site/Reveal";
import EInvoiceBanner from "@/components/site/EInvoiceBanner";
import { contactHref } from "@/components/site/content";
import Footer from "@/sections/Footer";
import Navbar from "@/sections/Navbar";

export const metadata: Metadata = {
  title: "Sphorix France | Gestion en ordre et outils sur mesure",
  description: "Pièces rangées, suivi de vos chiffres, facture électronique et outils sur mesure pour artisans, commerçants et indépendants.",
  alternates: { canonical: "/" },
};

const business = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Sphorix France",
  url: "https://www.sphorix.fr",
  logo: "https://www.sphorix.fr/logo/logo.png",
  image: "https://www.sphorix.fr/og-image.png",
  email: "contact@sphorix.fr",
  telephone: "+33781525393",
  areaServed: "FR",
  address: { "@type": "PostalAddress", streetAddress: "6 rue Gérard Philippe", postalCode: "18100", addressLocality: "Vierzon", addressCountry: "FR" },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business) }} />
      <Navbar />
      <main className="bg-[#FAF8F4] pt-20 text-[#1F2433]">
        <section className="bg-[#FFF9EC] px-4 py-16 sm:px-6 lg:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
            <Reveal>
              <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                Votre gestion en ordre, avec des <span className="text-[#1F2F96] underline decoration-[#FFC75A] decoration-4 underline-offset-4">outils faits pour vous</span>
              </h1>
              <p className="mt-5 text-lg text-[#454B5C]">Nous rangeons vos pièces, nous vous aidons à suivre vos chiffres et nous créons l’outil qui vous manque. Un seul interlocuteur.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={contactHref} className="rounded-lg bg-[#1F2F96] px-6 py-3 font-semibold text-white hover:bg-[#17247A]">Demander un diagnostic</Link>
                <Link href="/services" className="rounded-lg border border-[#1F2F96] bg-white px-6 py-3 font-semibold text-[#1F2F96]">Voir les services</Link>
              </div>
            </Reveal>
            <HeroDashboard />
          </div>
        </section>

        <NeedsSection />
        <SuiviDemo />

        <section className="px-4 py-10 sm:px-6">
          <div className="mx-auto max-w-6xl"><EInvoiceBanner /></div>
        </section>

        <MethodSection />

        <RoleSection />

        <section className="bg-[#FFC75A] px-4 py-14 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5">
            <div><h2 className="text-3xl font-bold">On commence par en parler ?</h2><p className="mt-2">Paris, Orléans, Vierzon, ou à distance.</p></div>
            <Link href={contactHref} className="rounded-lg bg-[#1F2F96] px-6 py-3 font-semibold text-white">Présenter votre activité</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
