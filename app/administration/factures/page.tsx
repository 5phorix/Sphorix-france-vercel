import type { Metadata } from "next";
import { redirect } from "next/navigation";

import AdminShell from "@/components/admin/AdminShell";
import InvoiceArchive from "@/components/admin/InvoiceArchive";
import { getClientPortalAdministrator } from "@/lib/client-portal/admin";
import type { Invoice } from "@/lib/factures/archive";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Archives factures | Administration", robots: { index: false, follow: false } };

export default async function InvoicesPage() {
  const administrator = await getClientPortalAdministrator().catch(() => null);
  if (!administrator) redirect("/administration/connexion");

  const { data, error } = await createSupabaseAdminClient()
    .from("company_invoices")
    .select("id, direction, party_name, invoice_number, invoice_date, amount_ttc, original_name")
    .order("invoice_date", { ascending: false })
    .limit(5000);
  if (error) console.error("Lecture de l’archive des factures impossible :", error);

  return (
    <AdminShell active="/administration/factures">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold">Archives factures</h1>
        {error ? (
          <p role="alert" className="mt-6 rounded-xl bg-amber-50 p-4 text-amber-900">
            L’archive n’est pas disponible. Vérifiez que la mise à jour de la base de données (company_invoices) a été appliquée.
          </p>
        ) : (
          <InvoiceArchive invoices={(data ?? []).map((row) => ({ ...row, amount_ttc: Number(row.amount_ttc) })) as Invoice[]} />
        )}
      </div>
    </AdminShell>
  );
}
