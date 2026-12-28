import type { Metadata } from "next";

import Navbar from "@/sections/Navbar";
import Contact from "@/sections/Contact";
import Footer from "@/sections/Footer";

export const metadata: Metadata = {
  title: "Contact | Sphorix France",
  description: "Parlons de votre activité : décrivez votre besoin, nous revenons vers vous.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#FAF8F4]">
        <Contact />
      </main>
      <Footer />
    </>
  );
}
