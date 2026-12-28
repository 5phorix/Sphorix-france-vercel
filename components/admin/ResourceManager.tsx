"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import type { Field, Resource } from "@/lib/admin/resources";

export type Row = Record<string, string | number | boolean | null> & { id: string };
export type ClientOption = { id: string; name: string };

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";

export default function ResourceManager({ resourceKey, resource, rows, clients }: { resourceKey: string; resource: Resource; rows: Row[]; clients: ClientOption[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const listed = resource.fields.filter((f) => f.list);
  const show = (row: Row, field: Field) => {
    const value = row[field.name];
    if (field.type === "checkbox") return value ? "Oui" : "Non";
    if (value === null || value === undefined || value === "") return "—";
    if (field.type === "client") return clients.find((c) => c.id === value)?.name ?? "—";
    if (field.type === "date") return String(value).split("-").reverse().join("/");
    return String(value);
  };
  const needle = search.trim().toLowerCase();
  const shown = rows.filter((row) => !needle || [...listed.map((f) => show(row, f)), row.full_name, row.email].join(" ").toLowerCase().includes(needle));

  const send = async (url: string, method: string, body: unknown) => {
    setBusy(true);
    setError("");
    const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    setBusy(false);
    if (!response?.ok) {
      const result = await response?.json().catch(() => null);
      setError(result?.error ?? "Action impossible.");
      return false;
    }
    router.refresh();
    return true;
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    if (resourceKey === "blog" && editing.status === "approuvé" && !window.confirm("Confirmer la publication de cet article à la date indiquée ?")) return;
    if (await send(`/api/admin/data/${resourceKey}`, editing.id ? "PATCH" : "POST", editing)) setEditing(null);
  };

  const remove = async (row: Row) => {
    if (window.confirm("Supprimer définitivement cet élément ?")) await send(`/api/admin/data/${resourceKey}`, "DELETE", { id: row.id });
  };

  const createClient = async (row: Row) => {
    const ok = await send("/api/admin/data/clients", "POST", {
      company_name: row.company_name || row.full_name,
      contact_name: row.full_name,
      email: row.email,
      phone: row.phone ?? "",
      activity: row.activity ?? "",
      status: "prospect",
    });
    if (ok) window.alert("Fiche client créée.");
  };

  const set = (name: string, value: unknown) => setEditing((current) => ({ ...current, [name]: value }));
  const blank = () => Object.fromEntries(resource.fields.map((f) => [f.name, f.type === "checkbox" ? false : f.required && f.options ? f.options[0] : ""]));
  const reply = (row: Row) =>
    `mailto:${encodeURIComponent(String(row.email))}?subject=${encodeURIComponent("Votre demande à Sphorix France")}&body=${encodeURIComponent(`Bonjour ${row.full_name},\n\nMerci pour votre message. Nous vous proposons un premier échange :\n- \n- \n\nLequel vous convient ?\n\nBien cordialement,\nSphorix France`)}`;

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-3xl font-bold">{resource.title}</h1>
      <p className="mt-1 text-sm text-slate-600">{resource.help}</p>

      <div className="mt-5 flex flex-wrap gap-3">
        {resource.canCreate && <button type="button" onClick={() => { setError(""); setEditing(blank()); }} className="rounded-lg bg-[#1F2F96] px-4 py-2 text-sm font-semibold text-white">Ajouter</button>}
        <input aria-label="Rechercher" placeholder="Rechercher" className={`${input} max-w-xs`} value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {editing && (
        <form onSubmit={save} className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
          {typeof editing.message === "string" && (
            <div className="mb-4 rounded-lg bg-slate-50 p-3 text-sm">
              <p className="font-semibold">{String(editing.full_name)} · {String(editing.email)} · {String(editing.phone ?? "")}</p>
              <p className="mt-2 whitespace-pre-wrap">{editing.message}</p>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {resource.fields.map((field) => {
              const value = String(editing[field.name] ?? "");
              const common = { id: field.name, required: field.required, className: input, value, onChange: (e: { target: { value: string } }) => set(field.name, e.target.value) };
              return (
                <div key={field.name} className={field.type === "textarea" ? "sm:col-span-2" : ""}>
                  <label htmlFor={field.name} className="mb-1 block text-sm font-semibold">{field.label}</label>
                  {field.type === "textarea" ? <textarea rows={field.name === "body" ? 10 : 3} {...common} />
                    : field.type === "select" ? (
                      <select {...common}>
                        {!field.required && <option value="">—</option>}
                        {value && !field.options?.includes(value) && <option>{value}</option>}
                        {field.options?.map((o) => <option key={o}>{o}</option>)}
                      </select>
                    ) : field.type === "client" ? (
                      <select {...common}>
                        <option value="">—</option>
                        {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    ) : field.type === "checkbox" ? (
                      <input id={field.name} type="checkbox" className="h-5 w-5" checked={editing[field.name] === true} onChange={(e) => set(field.name, e.target.checked)} />
                    ) : <input {...common} type={field.type === "number" ? "text" : field.type} inputMode={field.type === "number" ? "decimal" : undefined} />}
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex gap-3">
            <button type="submit" disabled={busy} className="rounded-lg bg-[#1F2F96] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Enregistrer</button>
            <button type="button" onClick={() => setEditing(null)} className="text-sm underline">Annuler</button>
          </div>
        </form>
      )}

      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              {resourceKey === "demandes" && <th className="px-3 py-2">Demande</th>}
              {listed.map((f) => <th key={f.name} className="px-3 py-2">{f.label}</th>)}
              <th className="px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.id} className="border-t border-slate-100 align-top">
                {resourceKey === "demandes" && <td className="px-3 py-2"><strong>{row.full_name}</strong><br />{row.subject}<br /><span className="text-slate-500">{String(row.created_at).slice(0, 10).split("-").reverse().join("/")}</span></td>}
                {listed.map((f) => <td key={f.name} className="px-3 py-2">{show(row, f)}</td>)}
                <td className="space-x-3 whitespace-nowrap px-3 py-2 font-semibold text-[#1F2F96]">
                  <button type="button" onClick={() => { setError(""); setEditing({ ...row }); window.scrollTo(0, 0); }} className="underline">Ouvrir</button>
                  {resourceKey === "demandes" && <a href={reply(row)} className="underline">Répondre</a>}
                  {resourceKey === "demandes" && <button type="button" disabled={busy} onClick={() => createClient(row)} className="underline">Créer le client</button>}
                  {resource.canDelete && <button type="button" disabled={busy} onClick={() => remove(row)} className="text-red-700 underline">Supprimer</button>}
                </td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan={listed.length + 2} className="px-3 py-6 text-center text-slate-500">Rien pour le moment.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
