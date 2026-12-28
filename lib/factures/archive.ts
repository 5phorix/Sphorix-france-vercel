export type Invoice = {
  id: string;
  direction: "sale" | "purchase";
  party_name: string;
  invoice_number: string;
  invoice_date: string;
  amount_ttc: number;
  original_name: string;
};

export const MAX_INVOICE_SIZE = 4 * 1024 * 1024;

export const INVOICE_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  xml: "application/xml",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

export const invoiceMimeType = (fileName: string) => INVOICE_TYPES[fileName.split(".").pop()?.toLowerCase() ?? ""] ?? null;

export function isIsoDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T00:00:00Z`).toJSON()?.startsWith(value) === true;
}

export const yearOf = (invoice: Pick<Invoice, "invoice_date">) => invoice.invoice_date.slice(0, 4);

/** Fin de conservation : 10 ans après la clôture (exercice calé sur l'année civile). */
export const keepUntil = (date: string) => `31/12/${Number(date.slice(0, 4)) + 10}`;

/** Numéros manquants dans les ventes, série par série (ex. F2026-001, F2026-003 → F2026-002). */
export function missingSaleNumbers(invoices: Pick<Invoice, "direction" | "invoice_number">[]) {
  const series = new Map<string, { width: number; values: Set<number> }>();
  for (const { direction, invoice_number } of invoices) {
    const match = direction === "sale" ? /^(.*?)(\d{1,9})$/.exec(invoice_number.trim()) : null;
    if (!match) continue;
    const entry = series.get(match[1]) ?? { width: match[2].length, values: new Set<number>() };
    entry.values.add(Number(match[2]));
    series.set(match[1], entry);
  }
  const missing: string[] = [];
  for (const [prefix, { width, values }] of series) {
    const sorted = [...values].sort((a, b) => a - b);
    for (let n = sorted[0]; n < sorted[sorted.length - 1] && missing.length < 50; n++) {
      if (!values.has(n)) missing.push(prefix + String(n).padStart(width, "0"));
    }
  }
  return missing;
}

/** Index CSV lisible par un tableur ; les formules sont neutralisées. */
export function toCsv(invoices: Invoice[]) {
  const cell = (value: string) => `"${(/^[=+\-@]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;
  const rows = invoices.map((i) => [
    cell(i.invoice_date),
    cell(i.direction === "sale" ? "Vente" : "Achat"),
    cell(i.invoice_number),
    cell(i.party_name),
    i.amount_ttc.toFixed(2).replace(".", ","),
    cell(i.original_name),
  ].join(";"));
  return "\uFEFF" + ["Date;Type;Numéro;Client ou fournisseur;Montant TTC;Fichier", ...rows].join("\r\n");
}
