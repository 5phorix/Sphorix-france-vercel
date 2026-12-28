import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import AdminShell from "@/components/admin/AdminShell";
import { adminDb } from "@/lib/admin/db";
import { addDays, todayInParis } from "@/lib/admin/resources";
import { getClientPortalAdministrator } from "@/lib/client-portal/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Aujourd’hui | Administration", robots: { index: false, follow: false } };

type Item = { label: string; date?: string | null };
const frDate = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

export default async function TodayPage() {
  if (!(await getClientPortalAdministrator().catch(() => null))) redirect("/administration/connexion");

  const db = adminDb();
  const today = todayInParis();
  const failures: unknown[] = [];
  const read = async (query: PromiseLike<{ data: unknown; error: unknown }>) => {
    const { data, error } = await query;
    if (error) failures.push(error);
    return (data ?? []) as Record<string, string | number | null>[];
  };

  const [newLeads, followUps, agenda, declarations, contracts, documents, requests, sales] = await Promise.all([
    read(db.from("contact_leads").select("full_name, subject, created_at").eq("follow_status", "nouvelle").order("created_at")),
    read(db.from("contact_leads").select("full_name, follow_up_on").lte("follow_up_on", today).neq("follow_status", "close")),
    read(db.from("agenda_events").select("title, event_date").eq("done", false).lte("event_date", addDays(today, 7)).order("event_date")),
    read(db.from("company_declarations").select("title, due_date").neq("status", "payée").lte("due_date", addDays(today, 30)).order("due_date")),
    read(db.from("company_contracts").select("title, end_date").eq("status", "signé").lte("end_date", addDays(today, 60)).order("end_date")),
    read(db.from("company_documents").select("title, expires_on").lte("expires_on", addDays(today, 60)).order("expires_on")),
    read(db.from("client_requests").select("title, due_date").in("status", ["demandé", "en préparation"]).order("due_date")),
    read(db.from("company_invoices").select("amount_ttc, invoice_date").eq("direction", "sale").gte("invoice_date", `${today.slice(0, 4)}-01-01`)),
  ]);

  const blocks: { title: string; href: string; items: Item[] }[] = [
    { title: "Demandes à traiter", href: "/administration/demandes", items: newLeads.map((r) => ({ label: `${r.full_name} — ${r.subject}`, date: String(r.created_at) })) },
    { title: "Relances", href: "/administration/demandes", items: followUps.map((r) => ({ label: String(r.full_name), date: String(r.follow_up_on) })) },
    { title: "Agenda (7 jours)", href: "/administration/agenda", items: agenda.map((r) => ({ label: String(r.title), date: String(r.event_date) })) },
    { title: "Déclarations (30 jours)", href: "/administration/declarations", items: declarations.map((r) => ({ label: String(r.title), date: String(r.due_date) })) },
    { title: "Documents à fournir", href: "/administration/documents-demandes", items: requests.map((r) => ({ label: String(r.title), date: r.due_date as string | null })) },
    { title: "Contrats qui se terminent (60 jours)", href: "/administration/contrats", items: contracts.map((r) => ({ label: String(r.title), date: String(r.end_date) })) },
    { title: "Documents qui expirent (60 jours)", href: "/administration/documents-internes", items: documents.map((r) => ({ label: String(r.title), date: String(r.expires_on) })) },
  ];

  const total = (prefix: string) => sales.filter((r) => String(r.invoice_date).startsWith(prefix)).reduce((sum, r) => sum + Number(r.amount_ttc), 0);
  const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

  return (
    <AdminShell active="/administration">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold">Aujourd’hui, {frDate(today)}</h1>
        {failures.length > 0 && <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-4 text-amber-900">Certaines rubriques ne sont pas encore activées : appliquez les mises à jour de la base de données.</p>}
        <p className="mt-3 text-slate-600">Ventes archivées : {euros.format(total(today.slice(0, 7)))} ce mois-ci, {euros.format(total(today.slice(0, 4)))} cette année.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {blocks.map((block) => (
            <section key={block.title} className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="flex justify-between gap-3 font-bold"><Link href={block.href} className="hover:underline">{block.title}</Link><span className="text-[#1F2F96]">{block.items.length}</span></h2>
              <ul className="mt-2 space-y-1 text-sm">
                {block.items.slice(0, 6).map((item, i) => (
                  <li key={i} className="flex justify-between gap-3">
                    <span>{item.label}</span>
                    {item.date && <span className={`shrink-0 ${item.date.slice(0, 10) < today ? "text-red-700" : "text-slate-500"}`}>{frDate(item.date)}</span>}
                  </li>
                ))}
                {!block.items.length && <li className="text-slate-500">Rien à faire.</li>}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
