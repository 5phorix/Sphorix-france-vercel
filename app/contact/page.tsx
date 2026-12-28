import { pageMetadata } from "@/lib/seo";

import Navbar from "@/sections/Navbar";
import Contact from "@/sections/Contact";
import Footer from "@/sections/Footer";

export const metadata = pageMetadata("Contact | Sphorix France", "Parlons de votre activité : décrivez votre besoin, nous revenons vers vous.", "/contact");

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
