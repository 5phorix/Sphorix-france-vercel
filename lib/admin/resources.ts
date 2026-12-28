export type FieldType = "text" | "textarea" | "email" | "date" | "number" | "select" | "client" | "checkbox";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  /** Affiché dans la liste. */
  list?: boolean;
};

export type Resource = {
  table: string;
  title: string;
  help: string;
  fields: Field[];
  order: { column: string; ascending: boolean };
  canCreate: boolean;
  canDelete: boolean;
};

const notes: Field = { name: "notes", label: "Notes", type: "textarea" };
const client: Field = { name: "client_id", label: "Client", type: "client", list: true };
const requiredClient: Field = { ...client, required: true };

export const RESOURCES: Record<string, Resource> = {
  demandes: {
    table: "contact_leads",
    title: "Demandes",
    help: "Les demandes reçues par le formulaire. Elles sont supprimées automatiquement après 24 mois.",
    order: { column: "created_at", ascending: false },
    canCreate: false,
    canDelete: false,
    fields: [
      { name: "follow_status", label: "Suivi", type: "select", options: ["nouvelle", "répondue", "devis envoyé", "close"], required: true, list: true },
      { name: "follow_up_on", label: "Relancer le", type: "date", list: true },
      { name: "admin_notes", label: "Notes", type: "textarea" },
    ],
  },
  clients: {
    table: "platform_subscribers",
    title: "Clients",
    help: "Une fiche par client, avec sa formule et son expert-comptable. Pour ne plus le suivre, passez-le en « archived ».",
    order: { column: "company_name", ascending: true },
    canCreate: true,
    canDelete: false,
    fields: [
      { name: "company_name", label: "Entreprise", type: "text", required: true, list: true },
      { name: "contact_name", label: "Contact", type: "text", list: true },
      { name: "email", label: "Email", type: "email", required: true, list: true },
      { name: "phone", label: "Téléphone", type: "text", list: true },
      { name: "activity", label: "Activité", type: "text" },
      { name: "plan", label: "Formule", type: "select", options: ["Mise en route", "Essentiel", "Pilotage"], list: true },
      { name: "status", label: "Statut", type: "select", options: ["prospect", "active", "past_due", "suspended", "archived"], required: true, list: true },
      { name: "accountant_firm", label: "Cabinet comptable", type: "text" },
      { name: "accountant_contact", label: "Interlocuteur au cabinet", type: "text" },
      { name: "accountant_email", label: "Email du cabinet", type: "email" },
      notes,
    ],
  },
  logiciels: {
    table: "client_tools",
    title: "Logiciels des clients",
    help: "N’enregistrez jamais de mot de passe ici.",
    order: { column: "name", ascending: true },
    canCreate: true,
    canDelete: true,
    fields: [
      requiredClient,
      { name: "name", label: "Logiciel", type: "text", required: true, list: true },
      { name: "usage", label: "Usage", type: "text", list: true },
      { name: "access", label: "Type d’accès accordé", type: "select", options: ["Aucun", "Invité", "Collaborateur", "Comptable"], list: true },
    ],
  },
  "documents-demandes": {
    table: "client_requests",
    title: "Documents demandés",
    help: "Ce que l’on vous demande, ou ce que vous attendez. Les fichiers se partagent depuis « Espace client ».",
    order: { column: "due_date", ascending: true },
    canCreate: true,
    canDelete: true,
    fields: [
      requiredClient,
      { name: "title", label: "Document", type: "text", required: true, list: true },
      { name: "recipient", label: "Concerne", type: "select", options: ["Client", "Expert-comptable", "Pièce attendue du client"], required: true, list: true },
      { name: "status", label: "Statut", type: "select", options: ["demandé", "en préparation", "envoyé", "reçu"], required: true, list: true },
      { name: "due_date", label: "Pour le", type: "date", list: true },
      notes,
    ],
  },
  agenda: {
    table: "agenda_events",
    title: "Agenda",
    help: "Rendez-vous, relances et échéances.",
    order: { column: "event_date", ascending: true },
    canCreate: true,
    canDelete: true,
    fields: [
      { name: "title", label: "Objet", type: "text", required: true, list: true },
      { name: "event_date", label: "Date", type: "date", required: true, list: true },
      { name: "event_time", label: "Heure", type: "text", list: true },
      { name: "kind", label: "Type", type: "select", options: ["Rendez-vous", "Relance", "Échéance"], required: true, list: true },
      client,
      { name: "done", label: "Fait", type: "checkbox", list: true },
      notes,
    ],
  },
  contrats: {
    table: "company_contracts",
    title: "Contrats",
    help: "Vos contrats et leurs dates de fin.",
    order: { column: "end_date", ascending: true },
    canCreate: true,
    canDelete: true,
    fields: [
      { name: "title", label: "Contrat", type: "text", required: true, list: true },
      client,
      { name: "counterparty", label: "Autre partie (si ce n’est pas un client)", type: "text" },
      { name: "status", label: "Statut", type: "select", options: ["brouillon", "envoyé", "signé", "terminé"], required: true, list: true },
      { name: "start_date", label: "Début", type: "date", list: true },
      { name: "end_date", label: "Fin", type: "date", list: true },
      { name: "amount", label: "Montant", type: "number", list: true },
      notes,
    ],
  },
  declarations: {
    table: "company_declarations",
    title: "Déclarations",
    help: "Saisissez les dates indiquées sur vos comptes officiels. La déclaration et le paiement se font sur les sites officiels.",
    order: { column: "due_date", ascending: true },
    canCreate: true,
    canDelete: true,
    fields: [
      { name: "title", label: "Déclaration", type: "text", required: true, list: true },
      { name: "organisme", label: "Organisme", type: "select", options: ["URSSAF", "Impôts", "CFE", "TVA", "Autre"], required: true, list: true },
      { name: "period", label: "Période", type: "text", list: true },
      { name: "due_date", label: "Échéance", type: "date", required: true, list: true },
      { name: "revenue", label: "Chiffre d’affaires déclaré", type: "number", list: true },
      { name: "status", label: "Statut", type: "select", options: ["à faire", "faite", "payée"], required: true, list: true },
      notes,
    ],
  },
  "documents-internes": {
    table: "company_documents",
    title: "Documents internes",
    help: "L’inventaire de vos documents d’entreprise et leurs dates d’expiration.",
    order: { column: "expires_on", ascending: true },
    canCreate: true,
    canDelete: true,
    fields: [
      { name: "title", label: "Document", type: "text", required: true, list: true },
      { name: "category", label: "Catégorie", type: "text", list: true },
      { name: "expires_on", label: "Expire le", type: "date", list: true },
      { name: "location", label: "Où il est rangé", type: "text", list: true },
      notes,
    ],
  },
  blog: {
    table: "blog_posts",
    title: "Blog",
    help: "Un article ne paraît que si vous le passez en « approuvé », à partir de sa date.",
    order: { column: "publish_on", ascending: false },
    canCreate: true,
    canDelete: true,
    fields: [
      { name: "title", label: "Titre", type: "text", required: true, list: true },
      { name: "topic", label: "Thème", type: "text", list: true },
      { name: "summary", label: "Résumé", type: "textarea", required: true },
      { name: "body", label: "Article (une ligne vide entre les paragraphes)", type: "textarea", required: true },
      { name: "publish_on", label: "Date de publication", type: "date", required: true, list: true },
      { name: "status", label: "Statut", type: "select", options: ["brouillon", "approuvé"], required: true, list: true },
    ],
  },
};

export const getResource = (key: string): Resource | null => (Object.hasOwn(RESOURCES, key) ? RESOURCES[key] : null);

const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const isUuid = (value: unknown): value is string => typeof value === "string" && uuid.test(value);

/** Ne garde que les champs prévus et les convertit ; renvoie un message si une valeur est refusée. */
export function parseRecord(resource: Resource, input: Record<string, unknown>) {
  const values: Record<string, string | number | boolean | null> = {};
  for (const field of resource.fields) {
    const raw = input[field.name];
    if (field.type === "checkbox") {
      values[field.name] = raw === true;
      continue;
    }
    let text = typeof raw === "string" ? raw.trim() : typeof raw === "number" ? String(raw) : "";
    if (!text) {
      if (field.required) return { error: `Renseignez « ${field.label} ».` };
      values[field.name] = field.type === "date" || field.type === "number" || field.type === "client" ? null : "";
      continue;
    }
    if (text.length > (field.type === "textarea" ? 20000 : 200)) return { error: `« ${field.label} » est trop long.` };
    if (field.type === "email") {
      text = text.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) return { error: `« ${field.label} » : adresse invalide.` };
    }
    if (field.type === "date" && !(/^\d{4}-\d{2}-\d{2}$/.test(text) && new Date(`${text}T00:00:00Z`).toJSON()?.startsWith(text))) {
      return { error: `« ${field.label} » : date invalide.` };
    }
    if (field.type === "select" && !field.options?.includes(text)) return { error: `« ${field.label} » : choix invalide.` };
    if (field.type === "client" && !uuid.test(text)) return { error: "Client invalide." };
    if (field.type === "number") {
      const amount = Number(text.replace(",", "."));
      if (!Number.isFinite(amount) || Math.abs(amount) >= 1e10) return { error: `« ${field.label} » : montant invalide.` };
      values[field.name] = Math.round(amount * 100) / 100;
      continue;
    }
    values[field.name] = text;
  }
  return { values };
}

export const slugify = (title: string) =>
  title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "article";

export function addDays(date: string, days: number) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

/** Date du jour à Paris, au format AAAA-MM-JJ. */
export const todayInParis = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(now);
