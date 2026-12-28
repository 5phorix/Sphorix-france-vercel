"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const needs = [
  "Ranger mes papiers",
  "Suivre mon argent",
  "Avoir un stock juste",
  "Un outil sur mesure",
  "Un suivi mensuel",
  "La facturation électronique",
];

const field =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1F2F96] focus:ring-2 focus:ring-[#1F2F96]/20";

const label = "mb-1.5 block text-base font-semibold text-slate-900";

const empty = { fullName: "", activity: "", email: "", phone: "", note: "", website: "" };

export default function ContactForm() {
  const [values, setValues] = useState(empty);
  const [selected, setSelected] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const startedAtRef = useRef(0);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const bind = (name: keyof typeof empty) => ({
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((current) => ({ ...current, [name]: e.target.value })),
  });

  const toggle = (need: string) =>
    setSelected((current) => (current.includes(need) ? current.filter((item) => item !== need) : [...current, need]));

  const validate = (): string => {
    if (selected.length === 0) return "Choisissez au moins un besoin.";
    if (values.fullName.trim().length < 2) return "Indiquez votre nom.";
    if (values.activity.trim().length < 2) return "Indiquez votre activité.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(values.email.trim())) return "Adresse email invalide.";
    if (!/^[+0-9().\s-]{6,25}$/.test(values.phone.trim())) return "Indiquez un numéro de téléphone valide.";
    if (!values.note.trim()) return "Écrivez votre message.";
    if (!consent) return "Veuillez accepter la politique de confidentialité.";
    return "";
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;

    const activity = values.activity.trim();
    const message = [
      `Activité : ${activity}`,
      `Besoins : ${selected.join(", ")}`,
      `Message : ${values.note.trim()}`,
    ].join("\n");

    setIsSending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactType: "entreprise",
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          subject: `${activity} : ${selected[0]}`.slice(0, 140),
          message,
          companyName: activity,
          companyRole: "",
          siret: "",
          activity,
          consent,
          marketingConsent: false,
          website: values.website,
          startedAt: startedAtRef.current,
        }),
      });

      const result = await response.json().catch(() => ({ error: "Réponse serveur invalide." }));
      if (!response.ok) throw new Error(result.error || "Erreur lors de l'envoi.");
      setSent(true);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Une erreur est survenue lors de l'envoi.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div id="contact-form" className="w-full scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(16,27,74,0.08)] sm:p-9">
      {sent ? (
        <motion.div role="status" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-10 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1F2F96] text-[#FFC426]">
            <Check aria-hidden="true" className="h-8 w-8" />
          </span>
          <h2 className="mt-5 text-2xl font-bold">Merci, c&apos;est bien reçu.</h2>
          <p className="mt-2 text-slate-600">Nous revenons vers vous rapidement.</p>
        </motion.div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <fieldset>
            <legend className={label}>Votre besoin</legend>
            <div className="grid grid-cols-2 gap-2">
              {needs.map((need) => {
                const on = selected.includes(need);
                return (
                  <button key={need} type="button" aria-pressed={on} onClick={() => toggle(need)} className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition sm:px-4 sm:py-3 sm:text-base ${on ? "border-[#1F2F96] bg-[#1F2F96] text-white" : "border-slate-300 bg-white text-slate-700 hover:border-[#1F2F96]"}`}>
                    {need}
                    {on && <Check aria-hidden="true" className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="full-name" className={label}>Nom</label>
              <input id="full-name" autoComplete="name" required maxLength={120} className={field} {...bind("fullName")} />
            </div>
            <div>
              <label htmlFor="activity" className={label}>Activité ou commerce</label>
              <input id="activity" autoComplete="organization" required maxLength={120} placeholder="Ex. fleuriste" className={field} {...bind("activity")} />
            </div>
            <div>
              <label htmlFor="email" className={label}>Email</label>
              <input id="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required maxLength={160} className={field} {...bind("email")} />
            </div>
            <div>
              <label htmlFor="phone" className={label}>Téléphone</label>
              <input id="phone" type="tel" autoComplete="tel" required maxLength={25} className={field} {...bind("phone")} />
            </div>
          </div>

          <div>
            <label htmlFor="contact-note" className={label}>Message</label>
            <textarea id="contact-note" required rows={3} maxLength={1000} className={field} {...bind("note")} />
          </div>

          <input tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...bind("website")} />

          <label className="flex items-start gap-3 text-sm text-slate-600">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required className="mt-0.5 h-4 w-4 shrink-0 accent-[#1F2F96]" />
            <span>
              J&apos;accepte que mes informations servent uniquement à me recontacter, selon la{" "}
              <Link href="/politique-confidentialite" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#1F2F96] underline underline-offset-4">
                politique de confidentialité
              </Link>
              .
            </span>
          </label>

          {error && <p role="alert" className="rounded-xl bg-red-50 p-3.5 font-medium text-red-700">{error}</p>}

          <button type="submit" disabled={isSending} className="w-full rounded-xl bg-[#1F2F96] px-7 py-3.5 text-base font-bold text-white transition hover:bg-[#17247A] disabled:opacity-50">
            {isSending ? "Envoi…" : "Envoyer ma demande"}
          </button>
        </form>
      )}
    </div>
  );
}
