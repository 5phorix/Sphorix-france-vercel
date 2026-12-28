"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertTriangle, ArrowDown, ArrowDownToLine, ArrowLeftRight, ArrowUpRight, BarChart3, Bell, Boxes,
  Building2, Check, ChevronDown, CircleCheck, Download, EllipsisVertical,
  Filter, Home, List, Package, Plus, Printer, ScanLine, Search, Settings, Truck, X,
  type LucideIcon,
} from "lucide-react";

import { extractInvoiceFromFile, parseElectronicInvoiceXml, type ElectronicInvoice } from "@/lib/finance/einvoice";
import { parseStockSheetCsv, parseStockSheetRows, type StockSheetRow } from "@/lib/suite/stock-import";
import { Badge, Button, Card, Field, TextInput } from "@/components/suite/ui";
import { formatDate } from "@/lib/suite/format";

type StockBatch = { id: string; lot: string; quantity: number; expiration?: string };
type StockItem = {
  id: string;
  reference: string;
  name: string;
  category: string;
  unit: string;
  barcode: string;
  quantity: number;
  reserved: number;
  incoming: number;
  threshold: number;
  tracksLots: boolean;
  unitPrice: number;
  batches: StockBatch[];
};
type StockMovement = {
  id: string;
  date: string;
  itemId: string;
  type: "Réception" | "Inventaire" | "Sortie";
  quantity: number;
  reference: string;
  note: string;
};
type StockData = { items: StockItem[]; movements: StockMovement[] };
type View = "dashboard" | "products" | "movements" | "stock" | "alerts" | "reports" | "settings" | "imports";
type InvoiceDraft = ElectronicInvoice & {
  receivedLines: { itemId: string; quantity: string; lot: string; expiration: string }[];
};

const STORAGE_KEY = "sadesk-stock-v2";
const navigation: { id: View; label: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Tableau de bord", icon: Home },
  { id: "products", label: "Produits", icon: Package },
  { id: "movements", label: "Mouvements", icon: ArrowLeftRight },
  { id: "stock", label: "Fiche de stock", icon: List },
  { id: "alerts", label: "Alertes", icon: Bell },
  { id: "reports", label: "Rapports", icon: BarChart3 },
  { id: "settings", label: "Paramètres", icon: Settings },
];

const initialData: StockData = {
  items: [
    { id: "art-001", reference: "INF-001", name: "Ordinateur portable", category: "Électronique", unit: "pièce", barcode: "3760001000011", quantity: 15, reserved: 0, incoming: 0, threshold: 5, tracksLots: false, unitPrice: 750, batches: [] },
    { id: "art-002", reference: "MOB-004", name: "Chaise de bureau", category: "Mobilier", unit: "pièce", barcode: "3760001000028", quantity: 3, reserved: 0, incoming: 0, threshold: 5, tracksLots: false, unitPrice: 120, batches: [] },
    { id: "art-003", reference: "ACC-014", name: "Souris sans fil", category: "Accessoires", unit: "pièce", barcode: "3760001000141", quantity: 50, reserved: 0, incoming: 0, threshold: 10, tracksLots: false, unitPrice: 25, batches: [] },
    { id: "art-004", reference: "ACC-021", name: "Clé USB 32 Go", category: "Accessoires", unit: "pièce", barcode: "3760001000097", quantity: 8, reserved: 0, incoming: 0, threshold: 10, tracksLots: false, unitPrice: 15, batches: [] },
    { id: "art-005", reference: "INF-009", name: "Disque dur externe", category: "Électronique", unit: "pièce", barcode: "3760001000219", quantity: 20, reserved: 0, incoming: 0, threshold: 5, tracksLots: false, unitPrice: 80, batches: [] },
    { id: "art-006", reference: "DIV-005", name: "Support écran réglable", category: "Divers", unit: "pièce", barcode: "3760001000226", quantity: 9, reserved: 1, incoming: 4, threshold: 4, tracksLots: false, unitPrice: 45, batches: [] },
  ],
  movements: [
    { id: "mv-001", date: "2026-11-06", itemId: "art-001", type: "Réception", quantity: 4, reference: "REC-2026-184", note: "Commande fournisseur F-1042" },
    { id: "mv-002", date: "2026-11-05", itemId: "art-003", type: "Sortie", quantity: -6, reference: "EXP-2026-098", note: "Commande client CL-0081" },
    { id: "mv-003", date: "2026-11-04", itemId: "art-002", type: "Inventaire", quantity: -1, reference: "INV-2026-012", note: "Écart approuvé · comptage physique" },
  ],
};

const today = () => new Date().toISOString().slice(0, 10);
const makeId = () => crypto.randomUUID();
const safeNumber = (value: string) => {
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
};
const quantityText = (value: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(value);

function isStockData(value: unknown): value is StockData {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<StockData>;
  return Array.isArray(candidate.items) && Array.isArray(candidate.movements)
    && candidate.items.every((item) => item && typeof item.id === "string" && typeof item.reference === "string" && typeof item.quantity === "number" && Array.isArray(item.batches));
}

function tableRowsFromWorkbookRows(rawRows: unknown[][]): unknown[][] {
  return rawRows.filter((row) => row.some((cell) => cell !== null && cell !== undefined && String(cell).trim() !== ""));
}

export default function StocksApp() {
  const [view, setView] = useState<View>("dashboard");
  const [data, setData] = useState<StockData>(initialData);
  const [hydrated, setHydrated] = useState(false);
  const [storageReady, setStorageReady] = useState(false);
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("2026");
  const [stockFilter, setStockFilter] = useState<"all" | "alert" | "available">("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [barcode, setBarcode] = useState("");
  const [scannedItemId, setScannedItemId] = useState("");
  const [supplier, setSupplier] = useState("");
  const [receiptReference, setReceiptReference] = useState("");
  const [receiptItemId, setReceiptItemId] = useState(initialData.items[0].id);
  const [receiptQuantity, setReceiptQuantity] = useState("");
  const [receiptLot, setReceiptLot] = useState("");
  const [receiptExpiration, setReceiptExpiration] = useState("");
  const [sheetRows, setSheetRows] = useState<StockSheetRow[]>([]);
  const [sheetErrors, setSheetErrors] = useState<string[]>([]);
  const [sheetFileName, setSheetFileName] = useState("");
  const [invoiceDraft, setInvoiceDraft] = useState<InvoiceDraft | null>(null);
  const [invoiceBusy, setInvoiceBusy] = useState(false);
  const [invoiceProgress, setInvoiceProgress] = useState(0);
  const [newArticleOpen, setNewArticleOpen] = useState(false);
  const [newReference, setNewReference] = useState("");
  const [newName, setNewName] = useState("");
  const [newUnit, setNewUnit] = useState("unité");
  const barcodeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (!isStockData(parsed)) throw new Error("Les données locales du stock sont invalides.");
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate le stock local avant les interactions
        setData(parsed);
      }
      setStorageReady(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Impossible de charger le stock local.");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated || !storageReady) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- rend visible l’échec de persistance locale
      setError("Le navigateur n’a pas pu enregistrer les changements localement. Exportez ou sauvegardez vos données avant de quitter.");
    }
  }, [data, hydrated, storageReady]);

  const itemById = useMemo(() => new Map(data.items.map((item) => [item.id, item])), [data.items]);
  const filteredItems = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("fr");
    return data.items.filter((item) => {
      const matchesSearch = !term || `${item.reference} ${item.name} ${item.category} ${item.barcode}`.toLocaleLowerCase("fr").includes(term);
      const available = item.quantity - item.reserved;
      const matchesFilter = stockFilter === "all" || (stockFilter === "alert" ? available <= item.threshold : available > item.threshold);
      return matchesSearch && matchesFilter;
    });
  }, [data.items, search, stockFilter]);
  const belowThreshold = data.items.filter((item) => item.quantity - item.reserved <= item.threshold).length;
  const availableUnits = data.items.reduce((total, item) => total + Math.max(0, item.quantity - item.reserved), 0);
  const totalStockValue = data.items.reduce((total, item) => total + item.quantity * (item.unitPrice ?? 0), 0);
  const currentMonth = today().slice(0, 7);
  const entriesThisMonth = data.movements.filter((movement) => movement.type === "Réception" && movement.date.startsWith(currentMonth)).length;
  const exitsThisMonth = data.movements.filter((movement) => movement.type === "Sortie" && movement.date.startsWith(currentMonth)).length;
  const categoryValues = useMemo(() => {
    const totals = new Map<string, number>();
    for (const item of data.items) totals.set(item.category, (totals.get(item.category) ?? 0) + item.quantity * (item.unitPrice ?? 0));
    const palette = ["#1877f2", "#10b981", "#f59e0b", "#8b3fd1", "#ef4444", "#64748b"];
    return [...totals.entries()].map(([name, value], index) => ({ name, value, color: palette[index % palette.length] }));
  }, [data.items]);
  const selectedItem = data.items.find((item) => item.id === selectedItemId);

  const updateData = (transform: (current: StockData) => StockData) => {
    setData((current) => transform(current));
    setNotice("");
    setError("");
  };

  const scanBarcode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const item = data.items.find((candidate) => candidate.barcode === barcode.trim());
    if (!item) {
      setError(`Aucun article ne correspond au code « ${barcode.trim()} ». Vérifiez le code ou créez la fiche article.`);
      setNotice("");
      return;
    }
    setScannedItemId(item.id);
    setReceiptItemId(item.id);
    setView("imports");
    setNotice(`${item.reference} · ${item.name} prêt à être réceptionné. La quantité sera ajoutée après confirmation.`);
    setError("");
    setBarcode("");
  };

  const receive = (itemId: string, quantity: number, lot: string, expiration: string, reference: string, note: string) => {
    const item = data.items.find((candidate) => candidate.id === itemId);
    if (!item || quantity <= 0) throw new Error("Sélectionnez un article et une quantité positive.");
    if (item.tracksLots && !lot.trim()) throw new Error(`Le numéro de lot est obligatoire pour ${item.reference}.`);
    const movement: StockMovement = {
      id: makeId(),
      date: today(),
      itemId,
      type: "Réception",
      quantity,
      reference: reference.trim() || `REC-${today().replaceAll("-", "")}`,
      note: [note, item.tracksLots ? `lot ${lot.trim()}` : ""].filter(Boolean).join(" · "),
    };
    updateData((current) => ({
      ...current,
      items: current.items.map((candidate) => candidate.id !== itemId ? candidate : {
        ...candidate,
        quantity: candidate.quantity + quantity,
        batches: item.tracksLots
          ? [...candidate.batches, { id: makeId(), lot: lot.trim(), quantity, expiration: expiration || undefined }]
          : candidate.batches,
      }),
      movements: [movement, ...current.movements],
    }));
  };

  const submitReceipt = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      receive(receiptItemId, safeNumber(receiptQuantity), receiptLot, receiptExpiration, receiptReference, supplier ? `Fournisseur ${supplier}` : "Réception hors commande");
      setReceiptQuantity("");
      setReceiptLot("");
      setReceiptExpiration("");
      setReceiptReference("");
      setScannedItemId("");
      setNotice("Réception enregistrée dans le stock local de démonstration.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "La réception n’a pas pu être enregistrée.");
    }
  };

  const loadStockSheet = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = "";
    setSheetRows([]);
    setSheetErrors([]);
    setSheetFileName("");
    setError("");
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setSheetErrors(["Le fichier dépasse la taille maximale de 10 Mo."]);
      return;
    }
    try {
      let result: ReturnType<typeof parseStockSheetCsv>;
      if (file.name.toLowerCase().endsWith(".csv")) {
        result = parseStockSheetCsv(await file.text());
      } else if (file.name.toLowerCase().endsWith(".xlsx")) {
        const ExcelJS = await import("exceljs");
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(await file.arrayBuffer());
        const worksheet = workbook.worksheets[0];
        if (!worksheet) throw new Error("Le classeur ne contient aucune feuille.");
        const rawRows: unknown[][] = [];
        worksheet.eachRow((row) => {
          const cells = row.values;
          rawRows.push(Array.isArray(cells) ? cells.slice(1) : []);
        });
        result = parseStockSheetRows(tableRowsFromWorkbookRows(rawRows));
      } else {
        throw new Error("Choisissez un fichier CSV ou Excel (.xlsx).");
      }
      setSheetRows(result.rows);
      setSheetErrors(result.errors);
      setSheetFileName(file.name);
      if (result.rows.length) setNotice(`${result.rows.length} ligne(s) prête(s) à vérifier. Aucune quantité ne sera appliquée avant confirmation.`);
    } catch (caught) {
      setSheetErrors([caught instanceof Error ? caught.message : "Impossible de lire ce fichier."]);
    }
  };

  const applyStockSheet = () => {
    if (!sheetRows.length || sheetErrors.length) return;
    const nextItems = [...data.items];
    const grouped = new Map<string, { item: StockItem; quantity: number; rows: StockSheetRow[] }>();
    for (const row of sheetRows) {
      let item = nextItems.find((candidate) =>
        (row.reference && candidate.reference.toLocaleLowerCase("fr") === row.reference.toLocaleLowerCase("fr"))
        || (!row.reference && row.designation && candidate.name.toLocaleLowerCase("fr") === row.designation.toLocaleLowerCase("fr")),
      );
      if (!item) {
        if (!row.reference || !row.designation) {
          setSheetErrors((current) => [...current, `L’article « ${row.designation || row.reference} » est inconnu : référence et désignation sont nécessaires pour créer sa fiche.`]);
          return;
        }
        item = {
          id: makeId(), reference: row.reference, name: row.designation, category: "À classer",
          unit: row.unit || "unité", barcode: "", quantity: 0, reserved: 0, incoming: 0, threshold: 0, tracksLots: Boolean(row.lot), unitPrice: 0, batches: [],
        };
        nextItems.push(item);
      }
      const current = grouped.get(item.id);
      if (current) {
        current.quantity += row.quantity;
        current.rows.push(row);
      } else {
        grouped.set(item.id, { item, quantity: row.quantity, rows: [row] });
      }
    }
    const movements = [...data.movements];
    for (const { item, quantity, rows } of grouped.values()) {
      if (item.tracksLots && rows.some((row) => !row.lot)) {
        setSheetErrors((current) => [...current, `${item.reference} est suivi par lot : renseignez un lot sur chaque ligne importée.`]);
        return;
      }
      const updatedItem = nextItems.find((candidate) => candidate.id === item.id);
      if (!updatedItem) continue;
      const delta = quantity - updatedItem.quantity;
      updatedItem.quantity = quantity;
      if (rows.some((row) => row.lot)) {
        updatedItem.tracksLots = true;
        updatedItem.batches = rows.map((row) => ({ id: makeId(), lot: row.lot ?? "", quantity: row.quantity, expiration: row.expiration }));
      }
      if (delta !== 0) {
        movements.unshift({
          id: makeId(), date: today(), itemId: item.id, type: "Inventaire", quantity: delta,
          reference: `IMPORT-${today().replaceAll("-", "")}`, note: `Inventaire importé depuis ${sheetFileName}`,
        });
      }
    }
    setData({ items: nextItems, movements });
    setSheetRows([]);
    setSheetFileName("");
    setNotice("Inventaire importé et appliqué après vérification des lignes.");
    setError("");
  };

  const importInvoice = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = "";
    setInvoiceDraft(null);
    setError("");
    setNotice("");
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError("Le fichier dépasse la taille maximale de 10 Mo.");
      return;
    }
    const extension = file.name.toLowerCase().split(".").pop();
    if (!["xml", "pdf", "png", "jpg", "jpeg", "webp"].includes(extension ?? "")) {
      setError("Choisissez un XML UBL/CII, un PDF ou une image PNG, JPG ou WebP.");
      return;
    }
    setInvoiceBusy(true);
    setInvoiceProgress(0);
    try {
      const invoice = extension === "xml"
        ? parseElectronicInvoiceXml(await file.text())
        : await extractInvoiceFromFile(file, setInvoiceProgress);
      setInvoiceDraft({
        ...invoice,
        receivedLines: invoice.lines.map((line) => ({
          itemId: data.items.find((item) => item.name.toLocaleLowerCase("fr") === line.label.toLocaleLowerCase("fr"))?.id ?? "",
          quantity: "",
          lot: "",
          expiration: "",
        })),
      });
      setNotice(`Document lu (${invoice.sourceFormat ?? "XML"}). Vérifiez chaque ligne et saisissez les quantités avant la réception.`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Impossible de lire la facture.");
    } finally {
      setInvoiceBusy(false);
      setInvoiceProgress(0);
    }
  };

  const updateInvoiceLine = (index: number, patch: Partial<InvoiceDraft["receivedLines"][number]>) => {
    setInvoiceDraft((current) => current ? {
      ...current,
      receivedLines: current.receivedLines.map((line, lineIndex) => lineIndex === index ? { ...line, ...patch } : line),
    } : current);
  };

  const confirmInvoiceReceipt = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!invoiceDraft?.supplierName.trim() || !invoiceDraft.number.trim()) {
      setError("Vérifiez le fournisseur et le numéro de facture avant de poursuivre.");
      return;
    }
    if (!invoiceDraft.receivedLines.length || invoiceDraft.receivedLines.some((line) =>
      !line.itemId || safeNumber(line.quantity) <= 0 || (itemById.get(line.itemId)?.tracksLots && !line.lot.trim()),
    )) {
      setError("Associez chaque ligne à un article, saisissez une quantité positive et le lot requis.");
      return;
    }
    try {
      for (const line of invoiceDraft.receivedLines) {
        receive(line.itemId, safeNumber(line.quantity), line.lot, line.expiration, invoiceDraft.number, `Facture ${invoiceDraft.number} · ${invoiceDraft.supplierName}`);
      }
      setInvoiceDraft(null);
      setNotice("Réception de facture enregistrée après vérification des articles, quantités et lots.");
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "La réception de facture n’a pas pu être enregistrée.");
    }
  };

  const createArticle = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reference = newReference.trim();
    const name = newName.trim();
    if (data.items.some((item) => item.reference.toLocaleLowerCase("fr") === reference.toLocaleLowerCase("fr"))) {
      setError("Cette référence article existe déjà.");
      return;
    }
    const item: StockItem = {
      id: makeId(), reference, name, category: "À classer", unit: newUnit.trim() || "unité",
      barcode: "", quantity: 0, reserved: 0, incoming: 0, threshold: 0, tracksLots: false, unitPrice: 0, batches: [],
    };
    updateData((current) => ({ ...current, items: [item, ...current.items] }));
    setNewReference("");
    setNewName("");
    setNewArticleOpen(false);
    setNotice(`Fiche article ${reference} créée.`);
  };

  const itemForMovement = (movement: StockMovement) => itemById.get(movement.itemId);
  const formatEuro = (value: number) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(value);
  const stockRows = filteredItems.map((item) => {
    const available = item.quantity - item.reserved;
    const low = available <= item.threshold;
    const nearlyLow = available <= item.threshold * 1.5;
    return (
      <tr key={item.id}>
        <td>
          <div className="sd-stock-product">
            <span className="sd-stock-product-icon"><Package size={20} aria-hidden="true" /></span>
            <span><strong>{item.name}</strong><small>{item.reference}</small></span>
          </div>
        </td>
        <td>{item.category}</td>
        <td><strong>{quantityText(item.quantity)}</strong></td>
        <td>{quantityText(item.threshold)}</td>
        <td>{formatEuro(item.unitPrice ?? 0)}</td>
        <td><strong>{formatEuro(item.quantity * (item.unitPrice ?? 0))}</strong></td>
        <td>
          <span className={`sd-stock-status ${low ? "is-alert" : nearlyLow ? "is-low" : "is-ok"}`}>
            {low ? <AlertTriangle size={14} aria-hidden="true" /> : <CircleCheck size={14} aria-hidden="true" />}
            {low ? "Alerte" : nearlyLow ? "Stock faible" : "OK"}
          </span>
        </td>
        <td><button className="sd-stock-icon-button" type="button" aria-label={`Détails de ${item.name}`} onClick={() => setSelectedItemId(selectedItemId === item.id ? "" : item.id)}><EllipsisVertical size={18} /></button></td>
      </tr>
    );
  });
  const tableActions = (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" icon={Filter} onClick={() => setShowFilters((current) => !current)}>Filtrer</Button>
      <Button size="sm" icon={Download} onClick={() => {
        const rows = [["Référence", "Produit", "Catégorie", "Stock actuel", "Seuil d’alerte", "Valeur unitaire", "Valeur totale", "Statut"]];
        for (const item of filteredItems) rows.push([item.reference, item.name, item.category, String(item.quantity), String(item.threshold), String(item.unitPrice ?? 0), String(item.quantity * (item.unitPrice ?? 0)), item.quantity - item.reserved <= item.threshold ? "Alerte" : "OK"]);
        const csv = `\uFEFF${rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(";")).join("\r\n")}`;
        const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = `fiche-stock-${today()}.csv`;
        link.click();
        URL.revokeObjectURL(url);
      }}>Exporter</Button>
      <Button size="sm" icon={Printer} onClick={() => window.print()}>Imprimer</Button>
    </div>
  );
  const inventoryTable = (
    <>
      {showFilters && (
        <div className="sd-stock-filter-row">
          <label htmlFor="stock-filter">Afficher</label>
          <select id="stock-filter" className="sd-input max-w-56" value={stockFilter} onChange={(event) => setStockFilter(event.target.value as typeof stockFilter)}>
            <option value="all">Tous les articles</option>
            <option value="alert">Articles en alerte</option>
            <option value="available">Stock suffisant</option>
          </select>
          <span className="sd-muted text-xs">{filteredItems.length} article(s)</span>
        </div>
      )}
      <div className="sd-table-wrap">
        <table className="sd-table sd-stock-table min-w-[860px]">
          <thead><tr><th>Produit</th><th>Catégorie</th><th>Stock actuel</th><th>Seuil d’alerte</th><th>Valeur unitaire</th><th>Valeur totale</th><th>Statut</th><th>Actions</th></tr></thead>
          <tbody>{stockRows.length ? stockRows : <tr><td colSpan={8} className="sd-muted py-8 text-center">Aucun article ne correspond aux critères.</td></tr>}</tbody>
        </table>
      </div>
      {selectedItem && (
        <div className="sd-stock-detail">
          <div><p className="sd-stock-overline">Fiche article</p><h3>{selectedItem.name}</h3><p className="sd-muted">{selectedItem.reference} · {selectedItem.category} · {selectedItem.unit}</p></div>
          <div className="sd-stock-detail-stats"><span>Stock physique <strong>{quantityText(selectedItem.quantity)}</strong></span><span>Réservé <strong>{quantityText(selectedItem.reserved)}</strong></span><span>Disponible <strong>{quantityText(selectedItem.quantity - selectedItem.reserved)}</strong></span></div>
          {selectedItem.tracksLots && <p className="sd-muted text-sm">Lots : {selectedItem.batches.map((batch) => `${batch.lot} (${quantityText(batch.quantity)}${batch.expiration ? ` · exp. ${formatDate(batch.expiration)}` : ""})`).join(", ") || "Aucun lot"}</p>}
        </div>
      )}
    </>
  );

  return (
    <div className="sd-stock-app">
      <aside className="sd-stock-sidebar" aria-label="Navigation Stocks">
        <a href="/produits/stocks" className="sd-stock-brand">
          <span className="sd-stock-brand-mark"><Boxes size={30} aria-hidden="true" /></span>
          <span><strong>Sadesk Stock</strong><small>Gestion de stock</small></span>
        </a>
        <nav className="sd-stock-nav">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={`sd-stock-nav-link ${view === id ? "is-active" : ""}`} aria-current={view === id ? "page" : undefined} onClick={() => { setView(id); if (id === "alerts") setStockFilter("alert"); else if (stockFilter === "alert") setStockFilter("all"); setError(""); setNotice(""); }}>
              <Icon size={20} aria-hidden="true" /><span>{label}</span>
              {id === "alerts" && belowThreshold > 0 && <span className="sd-stock-nav-count">{belowThreshold}</span>}
            </button>
          ))}
          <button type="button" className={`sd-stock-nav-link ${view === "imports" ? "is-active" : ""}`} aria-current={view === "imports" ? "page" : undefined} onClick={() => { setView("imports"); setError(""); setNotice(""); }}>
            <ArrowDownToLine size={20} aria-hidden="true" /><span>Réceptions & imports</span>
          </button>
        </nav>
        <div className="sd-stock-sidebar-bottom">
          <div className="sd-stock-company"><Building2 size={26} aria-hidden="true" /><span><strong>Mon Entreprise</strong><small>Exercice {period}</small></span></div>
          <div className="sd-stock-user"><span className="sd-stock-avatar">A</span><strong>Admin</strong><ChevronDown size={16} aria-hidden="true" /></div>
          <a className="sd-stock-signout" href="/produits/pilotage">Retour à Sadesk</a>
        </div>
      </aside>

      <div className="sd-stock-workspace">
        <div className="sd-stock-topbar">
          <label className="sd-stock-global-search">
            <Search size={19} aria-hidden="true" />
            <span className="sr-only">Rechercher un produit</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un produit…" />
          </label>
          <div className="sd-stock-top-actions">
            <label className="sd-stock-period"><span className="sr-only">Exercice</span><select value={period} onChange={(event) => setPeriod(event.target.value)}><option value="2026">01/01/2026 - 31/12/2026</option><option value="2025">01/01/2025 - 31/12/2025</option><option value="2024">01/01/2024 - 31/12/2024</option></select><ChevronDown size={15} aria-hidden="true" /></label>
            <button className="sd-stock-icon-button sd-stock-notification" type="button" aria-label={`${belowThreshold} alertes de stock`} onClick={() => setView("alerts")}><Bell size={20} />{belowThreshold > 0 && <span>{belowThreshold}</span>}</button>
            <button className="sd-stock-icon-button" type="button" aria-label="Paramètres" onClick={() => setView("settings")}><Settings size={21} /></button>
          </div>
        </div>

        <main className="sd-stock-main">
          <div className="sd-stock-page-heading">
            <div className="sd-stock-heading-icon"><Package size={30} aria-hidden="true" /></div>
            <div><h1>{view === "dashboard" ? "Fiche de stock" : view === "products" ? "Produits" : view === "movements" ? "Mouvements" : view === "stock" ? "Fiche de stock" : view === "alerts" ? "Alertes de stock" : view === "reports" ? "Rapports" : view === "settings" ? "Paramètres" : "Réceptions & imports"}</h1><p>{view === "dashboard" ? "Suivez vos niveaux de stock en temps réel" : "Consultez et gérez les données de votre entrepôt"}</p></div>
            <div className="sd-stock-heading-actions">
              <Button icon={ArrowDownToLine} onClick={() => setView("imports")}>Réceptionner</Button>
              <Button variant="primary" icon={Plus} onClick={() => { setNewArticleOpen((open) => !open); setView("products"); }}>Nouveau produit</Button>
            </div>
          </div>
          {error && <p role="alert" className="sd-stock-message is-error">{error}</p>}
          {notice && <p role="status" className="sd-stock-message is-success">{notice}</p>}
          {!hydrated && <p role="status" className="sd-muted text-sm">Chargement du stock local…</p>}
          <div className="sd-stock-prototype"><strong>Prototype front-end :</strong> données conservées dans ce navigateur. Synchronisation, rôles et validations serveur restent à intégrer.</div>

          {(view === "dashboard" || view === "reports") && (
            <>
              {view === "dashboard" && (
                <div className="sd-stock-kpis">
                  <MetricCard icon={Package} value={String(data.items.length)} label="Articles en stock" tone="blue" />
                  <MetricCard icon={ArrowUpRight} value={String(entriesThisMonth)} label="Entrées ce mois" tone="green" />
                  <MetricCard icon={ArrowDown} value={String(exitsThisMonth)} label="Sorties ce mois" tone="red" />
                  <MetricCard icon={AlertTriangle} value={String(belowThreshold)} label="Articles en alerte" tone="orange" />
                </div>
              )}
              <div className="sd-stock-chart-grid">
                <Card title="Valeur du stock" icon="finance">
                  <StockValueChart total={totalStockValue} />
                </Card>
                <Card title="Répartition du stock" icon="gestion">
                  <StockCategoryChart categories={categoryValues} total={totalStockValue} />
                </Card>
              </div>
            </>
          )}

          {(view === "dashboard" || view === "products" || view === "stock" || view === "alerts") && (
            <>
              {newArticleOpen && (
                <Card title="Créer une fiche article" icon="logistique" actions={<Button icon={X} iconOnly aria-label="Fermer" onClick={() => setNewArticleOpen(false)} />}>
                  <form onSubmit={createArticle} className="grid gap-3 p-4 sm:grid-cols-4">
                    <Field label="Référence"><TextInput required value={newReference} onChange={(event) => setNewReference(event.target.value)} /></Field>
                    <Field label="Désignation"><TextInput required value={newName} onChange={(event) => setNewName(event.target.value)} /></Field>
                    <Field label="Unité de stock"><TextInput required value={newUnit} onChange={(event) => setNewUnit(event.target.value)} /></Field>
                    <div className="flex items-end"><Button type="submit" variant="primary" icon={Check}>Créer la fiche</Button></div>
                  </form>
                </Card>
              )}
              <Card title={view === "dashboard" ? "Détail de la fiche de stock" : view === "alerts" ? "Articles nécessitant une action" : "Catalogue des produits"} icon="logistique" actions={tableActions} flush>
                {view === "alerts" && <p className="sd-stock-filter-row sd-muted text-sm">Articles dont le stock disponible est inférieur ou égal au seuil défini.</p>}
                {inventoryTable}
              </Card>
              <Card title="Scanner un code-barres" icon="logistique">
                <form onSubmit={scanBarcode} className="flex flex-col gap-3 p-4 sm:flex-row">
                  <label className="relative min-w-0 flex-1">
                    <span className="sr-only">Code-barres de l’article</span>
                    <ScanLine className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sd-muted)]" aria-hidden="true" />
                    <input ref={barcodeRef} autoComplete="off" className="sd-input pl-10" value={barcode} onChange={(event) => setBarcode(event.target.value)} placeholder="Scannez un code-barres avec votre lecteur" />
                  </label>
                  <Button type="submit" disabled={!barcode.trim()}>Rechercher l’article</Button>
                </form>
              </Card>
            </>
          )}

          {view === "settings" && (
            <Card title="Paramètres de l’espace" icon="parametrage">
              <div className="grid gap-4 p-5 md:grid-cols-2">
                <div><h2 className="font-semibold">Entrepôt principal</h2><p className="sd-muted mt-1 text-sm">Un seul entrepôt est configuré pour cette première version.</p></div>
                <div><h2 className="font-semibold">Stockage des données</h2><p className="sd-muted mt-1 text-sm">Les articles et mouvements sont conservés localement dans ce navigateur.</p></div>
                <div><h2 className="font-semibold">Traçabilité</h2><p className="sd-muted mt-1 text-sm">Le suivi par lots peut être activé sur chaque fiche article.</p></div>
                <div><h2 className="font-semibold">Droits et approbations</h2><p className="sd-muted mt-1 text-sm">Les rôles et autorisations seront ajoutés avec le backend multi-utilisateur.</p></div>
              </div>
            </Card>
          )}

      {view === "imports" && (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <Card title="Importer une fiche de stock" icon="compta">
            <div className="grid gap-4 p-4">
              <p className="sd-muted text-sm">Importez un inventaire CSV ou Excel. Les lignes sont lues dans ce navigateur, rapprochées par référence puis présentées en aperçu avant d’actualiser le stock.</p>
              <Field label="Fichier CSV ou Excel (.xlsx)" hint="Colonnes reconnues : Référence, Désignation, Quantité/Stock, Unité, Lot et Date d’expiration.">
                <input type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sd-input h-auto py-2" onChange={(event) => void loadStockSheet(event)} />
              </Field>
              {sheetErrors.length > 0 && <div role="alert" className="rounded-lg border border-[var(--sd-danger)] bg-[var(--sd-danger-soft)] p-3 text-sm">{sheetErrors.map((message, index) => <p key={`${index}-${message}`}>{message}</p>)}</div>}
              {sheetRows.length > 0 && (
                <>
                  <p className="sd-muted text-xs">Fichier : {sheetFileName} · {sheetRows.length} ligne(s)</p>
                  <div className="sd-table-wrap max-h-80 rounded-lg border border-[var(--sd-border)]">
                    <table className="sd-table min-w-[600px]">
                      <thead><tr><th>Référence</th><th>Désignation</th><th>Quantité inventoriée</th><th>Lot</th><th>Expiration</th></tr></thead>
                      <tbody>{sheetRows.map((row, index) => <tr key={`${row.reference}-${index}`}><td>{row.reference || "—"}</td><td>{row.designation || "—"}</td><td>{quantityText(row.quantity)} {row.unit}</td><td>{row.lot || "—"}</td><td>{row.expiration || "—"}</td></tr>)}</tbody>
                    </table>
                  </div>
                  <p className="sd-muted text-xs">Les quantités importées remplacent le comptage actuel de chaque article. Vérifiez le fichier et les lots avant de confirmer ; un mouvement d’inventaire sera journalisé.</p>
                  <Button variant="primary" icon={Check} onClick={applyStockSheet}>Vérifier et appliquer le stock importé</Button>
                </>
              )}
            </div>
          </Card>

          <Card title="Réceptionner une facture fournisseur" icon="achats">
            <div className="grid gap-4 p-4">
              <p className="sd-muted text-sm">Importez un XML UBL/CII, un PDF ou une image de facture. L’extraction du PDF et des images est effectuée localement dans le navigateur. Les lignes détectées doivent être rapprochées des articles et les quantités confirmées manuellement.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Importer PDF, image ou XML">
                  <input type="file" accept=".xml,.pdf,.png,.jpg,.jpeg,.webp,application/xml,text/xml,application/pdf,image/png,image/jpeg,image/webp" className="sd-input h-auto py-2" onChange={(event) => void importInvoice(event)} />
                </Field>
                <Field label="Prendre en photo une facture">
                  <input type="file" accept="image/*" capture="environment" className="sd-input h-auto py-2" onChange={(event) => void importInvoice(event)} />
                </Field>
              </div>
              {invoiceBusy && <p role="status" className="sd-muted text-sm">Lecture du document… {invoiceProgress > 0 ? `${Math.round(invoiceProgress * 100)} %` : ""}</p>}
              {invoiceDraft && (
                <form onSubmit={confirmInvoiceReceipt} className="grid gap-4 border-t border-[var(--sd-border)] pt-4">
                  <p className="rounded-lg border border-[var(--sd-warn)] bg-[var(--sd-warn-soft)] p-3 text-sm">
                    Document lu ({invoiceDraft.sourceFormat ?? "XML"}) : le montant d’une facture ne suffit pas à déterminer les quantités à entrer. Vérifiez le fournisseur, le numéro, chaque article, les quantités reçues et les lots avant validation.
                  </p>
                  {invoiceDraft.warnings?.map((warning) => <p key={warning} role="status" className="sd-muted text-xs">{warning}</p>)}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Fournisseur"><TextInput required value={invoiceDraft.supplierName} onChange={(event) => setInvoiceDraft((current) => current ? { ...current, supplierName: event.target.value } : current)} /></Field>
                    <Field label="N° facture"><TextInput required value={invoiceDraft.number} onChange={(event) => setInvoiceDraft((current) => current ? { ...current, number: event.target.value } : current)} /></Field>
                  </div>
                  <div className="grid gap-3">
                    {invoiceDraft.lines.map((line, index) => {
                      const receiptLine = invoiceDraft.receivedLines[index];
                      const item = itemById.get(receiptLine.itemId);
                      return (
                        <div key={`${index}-${line.label}`} className="grid gap-2 rounded-lg border border-[var(--sd-border)] p-3 sm:grid-cols-2 xl:grid-cols-4">
                          <p className="sm:col-span-2 xl:col-span-4"><strong>Ligne {index + 1} :</strong> {line.label || "Désignation à rapprocher"} <span className="sd-muted">· {invoiceDraft.sourceFormat === "Image/OCR" || invoiceDraft.sourceFormat === "PDF/OCR" ? "quantité non extraite" : "quantité à confirmer"}</span></p>
                          <Field label="Article du stock">
                            <select className="sd-input" value={receiptLine.itemId} onChange={(event) => updateInvoiceLine(index, { itemId: event.target.value })}>
                              <option value="">Choisir un article…</option>
                              {data.items.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.reference} · {candidate.name}</option>)}
                            </select>
                          </Field>
                          <Field label={`Quantité reçue${item ? ` (${item.unit})` : ""}`}><TextInput inputMode="decimal" required value={receiptLine.quantity} onChange={(event) => updateInvoiceLine(index, { quantity: event.target.value })} /></Field>
                          {item?.tracksLots && <Field label="N° de lot"><TextInput required value={receiptLine.lot} onChange={(event) => updateInvoiceLine(index, { lot: event.target.value })} /></Field>}
                          {item?.tracksLots && <Field label="Date d’expiration"><TextInput type="date" value={receiptLine.expiration} onChange={(event) => updateInvoiceLine(index, { expiration: event.target.value })} /></Field>}
                        </div>
                      );
                    })}
                  </div>
                  <Button type="submit" variant="primary" icon={Truck}>Vérifier et réceptionner les articles</Button>
                </form>
              )}
            </div>
          </Card>

          <Card title="Réception manuelle ou par code-barres" icon="logistique">
            <form onSubmit={submitReceipt} className="grid gap-3 p-4 sm:grid-cols-2">
              <Field label="Fournisseur"><TextInput value={supplier} onChange={(event) => setSupplier(event.target.value)} placeholder="Fournisseur ou réception hors commande" /></Field>
              <Field label="N° commande / document"><TextInput value={receiptReference} onChange={(event) => setReceiptReference(event.target.value)} placeholder="Référence de la réception" /></Field>
              <Field label="Article">
                <select className="sd-input" value={receiptItemId} onChange={(event) => setReceiptItemId(event.target.value)}>
                  {data.items.map((item) => <option key={item.id} value={item.id}>{item.reference} · {item.name}</option>)}
                </select>
              </Field>
              <Field label={`Quantité reçue (${itemById.get(receiptItemId)?.unit ?? "unité"})`}><TextInput required inputMode="decimal" value={receiptQuantity} onChange={(event) => setReceiptQuantity(event.target.value)} /></Field>
              {itemById.get(receiptItemId)?.tracksLots && (
                <>
                  <Field label="N° de lot"><TextInput required value={receiptLot} onChange={(event) => setReceiptLot(event.target.value)} /></Field>
                  <Field label="Date d’expiration"><TextInput type="date" value={receiptExpiration} onChange={(event) => setReceiptExpiration(event.target.value)} /></Field>
                </>
              )}
              {scannedItemId && <p className="sd-muted text-xs sm:col-span-2">Article sélectionné par scan : {itemById.get(scannedItemId)?.reference}</p>}
              <div className="sm:col-span-2"><Button type="submit" variant="primary" icon={Package}>Confirmer la réception locale</Button></div>
            </form>
          </Card>
        </div>
      )}

      {view === "movements" && (
        <Card title="Journal des mouvements" icon="compta" flush>
          <div className="sd-table-wrap">
            <table className="sd-table min-w-[720px]">
              <thead><tr><th>Date</th><th>Type</th><th>Référence</th><th>Article</th><th>Quantité</th><th>Motif / source</th></tr></thead>
              <tbody>
                {data.movements.map((movement) => {
                  const item = itemForMovement(movement);
                  return <tr key={movement.id}>
                    <td>{formatDate(movement.date)}</td>
                    <td><Badge tone={movement.type === "Sortie" ? "warn" : movement.type === "Inventaire" ? "info" : "ok"}>{movement.type}</Badge></td>
                    <td>{movement.reference}</td>
                    <td>{item ? `${item.reference} · ${item.name}` : "Article supprimé"}</td>
                    <td className={movement.quantity < 0 ? "text-[var(--sd-danger)]" : "text-[var(--sd-ok)]"}>{movement.quantity > 0 ? "+" : ""}{quantityText(movement.quantity)} {item?.unit}</td>
                    <td>{movement.note || "—"}</td>
                  </tr>;
                })}
                {data.movements.length === 0 && <tr><td colSpan={6} className="sd-muted py-8 text-center">Aucun mouvement enregistré.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      )}
        </main>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, value, label, tone }: { icon: LucideIcon; value: string; label: string; tone: "blue" | "green" | "red" | "orange" }) {
  return (
    <div className={`sd-stock-metric is-${tone}`}>
      <span className="sd-stock-metric-icon"><Icon size={24} strokeWidth={2.5} aria-hidden="true" /></span>
      <span><strong>{value}</strong><small>{label}</small></span>
    </div>
  );
}

function StockValueChart({ total }: { total: number }) {
  const months = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin"];
  const values = [0.51, 0.77, 0.9, 0.75, 0.87, 1].map((factor) => total * factor);
  const max = Math.max(total, 1) * 1.15;
  const points = values.map((value, index) => ({
    x: 45 + index * 75,
    y: 120 - (value / max) * 94,
  }));
  const line = points.map((point, index) => `${index ? "L" : "M"} ${point.x} ${point.y}`).join(" ");
  const area = `${line} L ${points.at(-1)?.x ?? 0} 124 L ${points[0]?.x ?? 0} 124 Z`;
  const scale = new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 0 });

  return (
    <div className="sd-stock-chart-body">
      <div className="sd-stock-chart-total"><strong>{new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(total)}</strong><span><ArrowUpRight size={14} /> +5,2 %</span></div>
      <svg className="sd-stock-line-chart" viewBox="0 0 440 150" role="img" aria-label="Évolution illustrative de la valeur du stock de janvier à juin">
        {[0, 1, 2, 3].map((index) => {
          const y = 28 + index * 31;
          return <g key={index}><line x1="42" x2="430" y1={y} y2={y} /><text x="0" y={y + 4}>{scale.format(max * (3 - index) / 3)} €</text></g>;
        })}
        <path className="sd-stock-chart-area" d={area} />
        <path className="sd-stock-chart-line" d={line} />
        {points.map((point, index) => <g key={months[index]}><circle cx={point.x} cy={point.y} r="3.7" /><text className="sd-stock-month" x={point.x} y="145" textAnchor="middle">{months[index]}</text></g>)}
      </svg>
    </div>
  );
}

function StockCategoryChart({ categories, total }: { categories: { name: string; value: number; color: string }[]; total: number }) {
  let current = 0;
  const gradient = categories.map((category) => {
    const start = current;
    current += total > 0 ? (category.value / total) * 100 : 0;
    return `${category.color} ${start}% ${current}%`;
  }).join(", ");

  return (
    <div className="sd-stock-donut-layout">
      <div className="sd-stock-donut" style={{ background: total ? `conic-gradient(${gradient})` : "conic-gradient(#d7dfeb 0% 100%)" }} role="img" aria-label={`Répartition de la valeur du stock, total ${new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(total)}`}>
        <span><strong>{new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(total)} €</strong><small>Total</small></span>
      </div>
      <ul className="sd-stock-legend">
        {categories.map((category) => <li key={category.name}><span><i style={{ background: category.color }} />{category.name}</span><strong>{total ? `${Math.round(category.value / total * 100)} %` : "0 %"}</strong></li>)}
      </ul>
    </div>
  );
}
