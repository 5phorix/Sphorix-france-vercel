import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import { getClientPortalAdministrator, isSameOriginRequest } from "@/lib/client-portal/admin";
import { MAX_INVOICE_SIZE, invoiceMimeType, isIsoDate } from "@/lib/factures/archive";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const bucket = "company-invoices-private";
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return fail("Origine de la requête invalide.", 403);

  try {
    const administrator = await getClientPortalAdministrator().catch(() => null);
    if (!administrator) return fail("Accès administrateur requis.", 403);

    const form = await request.formData();
    const text = (key: string) => String(form.get(key) ?? "").trim();
    const direction = text("direction");
    const partyName = text("partyName");
    const invoiceNumber = text("invoiceNumber");
    const invoiceDate = text("invoiceDate");
    const amount = Number(text("amount").replace(",", ".") || Number.NaN);
    const file = form.get("file");
    const mimeType = file instanceof File ? invoiceMimeType(file.name) : null;

    if (
      (direction !== "sale" && direction !== "purchase")
      || partyName.length < 1 || partyName.length > 160
      || invoiceNumber.length < 1 || invoiceNumber.length > 80
      || !isIsoDate(invoiceDate)
      || !Number.isFinite(amount) || Math.abs(amount) >= 1e10
      || !(file instanceof File) || !mimeType || file.size < 1 || file.size > MAX_INVOICE_SIZE
    ) {
      return fail("Vérifiez les champs et le fichier (PDF, XML, JPG ou PNG, 4 Mo maximum).", 400);
    }

    const data = Buffer.from(await file.arrayBuffer());
    const sha256 = createHash("sha256").update(data).digest("hex");
    const supabase = createSupabaseAdminClient();

    const { data: existing, error: findError } = await supabase.from("company_invoices").select("id").eq("sha256", sha256).maybeSingle();
    if (findError) throw findError;
    if (existing) return fail("Ce fichier est déjà archivé.", 409);

    const id = randomUUID();
    const storagePath = `${invoiceDate.slice(0, 4)}/${id}`;
    const { error: uploadError } = await supabase.storage.from(bucket).upload(storagePath, data, { contentType: mimeType, upsert: false });
    if (uploadError) throw uploadError;

    const { error: insertError } = await supabase.from("company_invoices").insert({
      id,
      direction,
      party_name: partyName,
      invoice_number: invoiceNumber,
      invoice_date: invoiceDate,
      amount_ttc: Math.round(amount * 100) / 100,
      original_name: file.name.replace(/[\\/\u0000-\u001f\u007f]/g, "_").slice(-255),
      storage_path: storagePath,
      mime_type: mimeType,
      file_size: file.size,
      sha256,
      uploaded_by: administrator.userId,
    });

    if (insertError) {
      await supabase.storage.from(bucket).remove([storagePath]);
      throw insertError;
    }

    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    console.error("Échec de l’archivage d’une facture :", error);
    return fail("La facture n’a pas pu être archivée.", 500);
  }
}
