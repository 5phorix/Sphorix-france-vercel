import { NextResponse } from "next/server";

import { getClientPortalAdministrator } from "@/lib/client-portal/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const notFound = () => NextResponse.json({ error: "Facture introuvable." }, { status: 404 });
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return notFound();

  try {
    if (!(await getClientPortalAdministrator().catch(() => null))) {
      return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
    }
    const supabase = createSupabaseAdminClient();
    const { data: invoice, error } = await supabase.from("company_invoices").select("storage_path, original_name").eq("id", id).maybeSingle();
    if (error) throw error;
    if (!invoice) return notFound();

    const { data: signed, error: signError } = await supabase.storage
      .from("company-invoices-private")
      .createSignedUrl(invoice.storage_path, 60, { download: invoice.original_name });
    if (signError) throw signError;
    return NextResponse.redirect(signed.signedUrl, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    console.error("Échec du téléchargement d’une facture :", error);
    return NextResponse.json({ error: "La facture n’a pas pu être téléchargée." }, { status: 500 });
  }
}
