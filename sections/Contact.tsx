import ContactArt from "@/components/site/ContactArt";

import ContactForm from "./ContactForm";

export default function Contact() {
  return (
    <section id="contact" className="px-4 pb-16 pt-28 text-[#101B4A] sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <div className="text-center lg:sticky lg:top-28 lg:text-left">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Parlons de <span className="text-[#0B4FE0]">votre activité</span>
          </h1>
          <p className="mt-3 text-lg text-[#454B5C]">Quelques informations suffisent.</p>
          <ContactArt />
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
