import { NextResponse } from "next/server";

import { getClientPortalAdministrator } from "@/lib/client-portal/admin";
import { toCsv, type Invoice } from "@/lib/factures/archive";
import { createZip } from "@/lib/factures/zip";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const year = new URL(request.url).searchParams.get("year") ?? "";
  if (!/^\d{4}$/.test(year)) return NextResponse.json({ error: "Année invalide." }, { status: 400 });

  try {
    if (!(await getClientPortalAdministrator().catch(() => null))) {
      return NextResponse.json({ error: "Accès administrateur requis." }, { status: 403 });
    }
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("company_invoices")
      .select("id, direction, party_name, invoice_number, invoice_date, amount_ttc, original_name, storage_path")
      .gte("invoice_date", `${year}-01-01`)
      .lte("invoice_date", `${year}-12-31`)
      .order("invoice_date");
    if (error) throw error;
    if (!data.length) return NextResponse.json({ error: "Aucune facture pour cette année." }, { status: 404 });

    const files: { name: string; data: Uint8Array }[] = [];
    for (const [index, row] of data.entries()) {
      const { data: blob, error: downloadError } = await supabase.storage.from("company-invoices-private").download(row.storage_path);
      if (downloadError) throw downloadError;
      const folder = row.direction === "sale" ? "ventes" : "achats";
      files.push({ name: `${folder}/${String(index + 1).padStart(4, "0")}-${row.original_name}`, data: new Uint8Array(await blob.arrayBuffer()) });
    }
    const invoices = data.map((row) => ({ ...row, amount_ttc: Number(row.amount_ttc) })) as Invoice[];
    files.unshift({ name: "index.csv", data: Buffer.from(toCsv(invoices), "utf8") });

    return new NextResponse(new Uint8Array(createZip(files)), {
      headers: {
        "content-type": "application/zip",
        "content-disposition": `attachment; filename="factures-${year}.zip"`,
        "cache-control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Échec de l’export des factures :", error);
    return NextResponse.json({ error: "L’export a échoué." }, { status: 500 });
  }
}
