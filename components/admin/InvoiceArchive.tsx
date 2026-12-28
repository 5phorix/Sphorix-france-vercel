"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { MAX_INVOICE_SIZE, invoiceMimeType, keepUntil, missingSaleNumbers, yearOf, type Invoice } from "@/lib/factures/archive";

type Draft = { key: number; file: File; direction: string; partyName: string; invoiceNumber: string; invoiceDate: string; amount: string; error: string };

const field = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const frDate = (iso: string) => iso.split("-").reverse().join("/");
let nextKey = 0;

export default function InvoiceArchive({ invoices }: { invoices: Invoice[] }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [year, setYear] = useState("");
  const [direction, setDirection] = useState("");
  const [search, setSearch] = useState("");

  const years = [...new Set(invoices.map(yearOf))].sort().reverse();
  const needle = search.trim().toLowerCase();
  const shown = invoices.filter((i) =>
    (!year || yearOf(i) === year)
    && (!direction || i.direction === direction)
    && (!needle || `${i.party_name} ${i.invoice_number} ${frDate(i.invoice_date)} ${i.amount_ttc.toFixed(2).replace(".", ",")}`.toLowerCase().includes(needle)));
  const missing = missingSaleNumbers(invoices);
  const total = (kind: Invoice["direction"]) => shown.filter((i) => i.direction === kind).reduce((sum, i) => sum + i.amount_ttc, 0);

  const addFiles = (files: FileList | null) => {
    const accepted: Draft[] = [];
    const refused: string[] = [];
    for (const file of Array.from(files ?? [])) {
      if (!invoiceMimeType(file.name) || file.size > MAX_INVOICE_SIZE) refused.push(file.name);
      else accepted.push({ key: nextKey++, file, direction: "sale", partyName: "", invoiceNumber: "", invoiceDate: "", amount: "", error: "" });
    }
    setDrafts((current) => [...current, ...accepted]);
    setNotice(refused.length ? `Fichiers refusés (PDF, XML, JPG ou PNG, 4 Mo maximum) : ${refused.join(", ")}` : "");
  };

  const update = (key: number, patch: Partial<Draft>) =>
    setDrafts((current) => current.map((d) => (d.key === key ? { ...d, ...patch } : d)));

  const archive = async () => {
    setBusy(true);
    let saved = 0;
    for (const draft of drafts) {
      const body = new FormData();
      for (const name of ["direction", "partyName", "invoiceNumber", "invoiceDate", "amount", "file"] as const) body.append(name, draft[name]);
      const response = await fetch("/api/admin/invoices", { method: "POST", body }).catch(() => null);
      if (response?.ok) {
        saved++;
        setDrafts((current) => current.filter((d) => d.key !== draft.key));
      } else {
        const result = await response?.json().catch(() => null);
        update(draft.key, { error: result?.error ?? "Envoi impossible." });
      }
    }
    setNotice(saved ? `${saved} facture(s) archivée(s).` : "");
    setBusy(false);
    router.refresh();
  };

  return (
    <>
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
        className="mt-6 block cursor-pointer rounded-2xl border-2 border-dashed border-[#1F2F96]/40 bg-white p-8 text-center focus-within:border-[#1F2F96]"
      >
        <span className="font-semibold text-[#1F2F96]">Glissez vos factures ici, ou cliquez pour les choisir</span>
        <span className="mt-1 block text-sm text-slate-500">PDF, XML, JPG ou PNG, 4 Mo maximum par fichier</span>
        <input type="file" multiple accept=".pdf,.xml,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
      </label>

      <p role="status" className="mt-3 text-sm text-slate-700">{notice}</p>

      {drafts.length > 0 && (
        <form onSubmit={(e) => { e.preventDefault(); void archive(); }} className="space-y-3">
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Vérifiez chaque ligne : une facture archivée ne peut plus être supprimée ni modifiée.</p>
          {drafts.map((d) => (
            <fieldset key={d.key} className="rounded-xl border border-slate-200 bg-white p-4">
              <legend className="px-1 text-sm font-semibold">{d.file.name}</legend>
              <div className="grid gap-2 sm:grid-cols-5">
                <select aria-label="Type" className={field} value={d.direction} onChange={(e) => update(d.key, { direction: e.target.value })}>
                  <option value="sale">Vente</option>
                  <option value="purchase">Achat</option>
                </select>
                <input required aria-label="Client ou fournisseur" placeholder={d.direction === "sale" ? "Client" : "Fournisseur"} maxLength={160} className={field} value={d.partyName} onChange={(e) => update(d.key, { partyName: e.target.value })} />
                <input required aria-label="Numéro de facture" placeholder="Numéro" maxLength={80} className={field} value={d.invoiceNumber} onChange={(e) => update(d.key, { invoiceNumber: e.target.value })} />
                <input required aria-label="Date de la facture" type="date" className={field} value={d.invoiceDate} onChange={(e) => update(d.key, { invoiceDate: e.target.value })} />
                <input required aria-label="Montant TTC" placeholder="Montant TTC" inputMode="decimal" className={field} value={d.amount} onChange={(e) => update(d.key, { amount: e.target.value })} />
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 text-sm">
                <span role="alert" className="text-red-700">{d.error}</span>
                <button type="button" disabled={busy} onClick={() => setDrafts((c) => c.filter((x) => x.key !== d.key))} className="text-slate-500 underline">Retirer</button>
              </div>
            </fieldset>
          ))}
          <button type="submit" disabled={busy} className="rounded-lg bg-[#1F2F96] px-5 py-2.5 font-semibold text-white disabled:opacity-50">
            {busy ? "Archivage…" : `Archiver ${drafts.length} facture(s)`}
          </button>
        </form>
      )}

      {missing.length > 0 && (
        <p className="mt-6 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Numéros de vente absents de l’archive : {missing.join(", ")}</p>
      )}

      <div className="mt-8 flex flex-wrap gap-2">
        <select aria-label="Année" className={`${field} w-auto`} value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">Toutes les années</option>
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
        <select aria-label="Type de facture" className={`${field} w-auto`} value={direction} onChange={(e) => setDirection(e.target.value)}>
          <option value="">Ventes et achats</option>
          <option value="sale">Ventes</option>
          <option value="purchase">Achats</option>
        </select>
        <input aria-label="Rechercher" placeholder="Nom, numéro, date ou montant" className={`${field} max-w-xs`} value={search} onChange={(e) => setSearch(e.target.value)} />
        {year && <a href={`/api/admin/invoices/export?year=${year}`} className="rounded-lg border border-[#1F2F96] px-4 py-2 text-sm font-semibold text-[#1F2F96]">Exporter {year}</a>}
      </div>

      <p className="mt-3 text-sm text-slate-600">{shown.length} facture(s) · Ventes {euros.format(total("sale"))} · Achats {euros.format(total("purchase"))}</p>

      <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>{["Date", "Type", "Numéro", "Client ou fournisseur", "Montant TTC", "À garder jusqu’au", "Fichier"].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {shown.map((i) => (
              <tr key={i.id} className="border-t border-slate-100">
                <td className="px-3 py-2">{frDate(i.invoice_date)}</td>
                <td className="px-3 py-2">{i.direction === "sale" ? "Vente" : "Achat"}</td>
                <td className="px-3 py-2">{i.invoice_number}</td>
                <td className="px-3 py-2">{i.party_name}</td>
                <td className="px-3 py-2">{euros.format(i.amount_ttc)}</td>
                <td className="px-3 py-2">{keepUntil(i.invoice_date)}</td>
                <td className="px-3 py-2"><a href={`/api/admin/invoices/${i.id}`} className="font-semibold text-[#1F2F96] underline">Télécharger</a></td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan={7} className="px-3 py-6 text-center text-slate-500">Aucune facture.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
