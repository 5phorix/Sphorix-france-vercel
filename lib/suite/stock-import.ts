export type StockSheetRow = {
  reference: string;
  designation: string;
  quantity: number;
  unit?: string;
  lot?: string;
  expiration?: string;
};

function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase("fr")
    .replace(/[^a-z0-9]/g, "");
}

function cellText(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object" && "text" in value) {
    return String(value.text ?? "").trim();
  }
  return "";
}

function quantityValue(value: unknown): number | undefined {
  if (typeof value === "number") return Number.isFinite(value) && value >= 0 ? value : undefined;
  const normalized = cellText(value).replace(/[\s\u00a0]/g, "").replace(",", ".");
  if (!normalized) return undefined;
  const quantity = Number(normalized);
  return Number.isFinite(quantity) && quantity >= 0 ? quantity : undefined;
}

function expirationValue(value: unknown): string | undefined {
  const text = cellText(value);
  if (!text) return undefined;
  let date = "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) date = text;
  const frenchDate = text.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (frenchDate) date = `${frenchDate[3]}-${frenchDate[2].padStart(2, "0")}-${frenchDate[1].padStart(2, "0")}`;
  if (!date) return undefined;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date ? date : undefined;
}

const HEADER_ALIASES = {
  reference: ["reference", "ref", "code", "sku", "article"],
  designation: ["designation", "nom", "produit", "libelle"],
  quantity: ["quantite", "quantity", "stock", "stockphysique", "comptage"],
  unit: ["unite", "unit"],
  lot: ["lot", "numerodelot"],
  expiration: ["expiration", "dateexpiration", "datedexpiration", "peremption", "dateperemption"],
} as const;

export function parseStockSheetRows(rawRows: unknown[][]): { rows: StockSheetRow[]; errors: string[] } {
  const [headerRow, ...dataRows] = rawRows;
  if (!headerRow?.length) return { rows: [], errors: ["Le fichier ne contient pas de ligne d’en-tête."] };

  const headers = headerRow.map(normalizeHeader);
  const column = (key: keyof typeof HEADER_ALIASES) => headers.findIndex((header) =>
    HEADER_ALIASES[key].some((alias) => header === alias),
  );
  const referenceColumn = column("reference");
  const designationColumn = column("designation");
  const quantityColumn = column("quantity");
  if (quantityColumn < 0 || (referenceColumn < 0 && designationColumn < 0)) {
    return {
      rows: [],
      errors: ["Colonnes requises : Référence ou Désignation, et Quantité (ou Stock)."],
    };
  }

  const rows: StockSheetRow[] = [];
  const errors: string[] = [];
  dataRows.forEach((cells, index) => {
    if (!cells.some((cell) => cellText(cell))) return;
    const reference = referenceColumn >= 0 ? cellText(cells[referenceColumn]) : "";
    const designation = designationColumn >= 0 ? cellText(cells[designationColumn]) : "";
    const quantity = quantityValue(cells[quantityColumn]);
    if ((!reference && !designation) || quantity === undefined) {
      errors.push(`Ligne ${index + 2} : référence ou désignation et quantité valide requises.`);
      return;
    }

    const expiration = expirationValue(cells[column("expiration")]);
    const rawExpiration = cellText(cells[column("expiration")]);
    if (rawExpiration && !expiration) {
      errors.push(`Ligne ${index + 2} : date d’expiration invalide.`);
      return;
    }
    rows.push({
      reference,
      designation,
      quantity,
      unit: cellText(cells[column("unit")]) || undefined,
      lot: cellText(cells[column("lot")]) || undefined,
      expiration,
    });
  });

  if (rows.length === 0 && errors.length === 0) errors.push("Aucune ligne article exploitable n’a été trouvée.");
  return { rows, errors };
}

export function parseStockSheetCsv(csv: string): { rows: StockSheetRow[]; errors: string[] } {
  const firstLine = csv.replace(/^\uFEFF/, "").split(/\r?\n/, 1)[0] ?? "";
  const delimiter = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rawRows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < csv.length; index += 1) {
    const character = csv[index];
    if (character === '"') {
      if (quoted && csv[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === delimiter && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && csv[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.trim())) rawRows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }
  row.push(cell);
  if (row.some((value) => value.trim())) rawRows.push(row);

  if (quoted) return { rows: [], errors: ["Le fichier CSV contient une cellule entre guillemets non terminée."] };
  return parseStockSheetRows(rawRows);
}
