import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import AdminShell from "@/components/admin/AdminShell";
import ResourceManager, { type Row } from "@/components/admin/ResourceManager";
import { adminDb } from "@/lib/admin/db";
import { getResource } from "@/lib/admin/resources";
import { getClientPortalAdministrator } from "@/lib/client-portal/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Administration | Sphorix France", robots: { index: false, follow: false } };

export default async function ResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource: key } = await params;
  const resource = getResource(key);
  if (!resource) notFound();
  if (!(await getClientPortalAdministrator().catch(() => null))) redirect("/administration/connexion");

  const db = adminDb();
  const [{ data, error }, { data: clients }] = await Promise.all([
    db.from(resource.table).select("*").order(resource.order.column, { ascending: resource.order.ascending }).limit(1000),
    db.from("platform_subscribers").select("id, company_name").order("company_name"),
  ]);
  if (error) console.error(`Lecture impossible (${key}) :`, error);

  // Une colonne ajoutée par la mise à jour manque tant que celle-ci n’est pas appliquée.
  const missing = error || (data?.length && resource.fields.some((f) => !(f.name in data[0])));

  return (
    <AdminShell active={`/administration/${key}`}>
      {missing ? (
        <p role="alert" className="rounded-xl bg-amber-50 p-4 text-amber-900">
          « {resource.title} » n’est pas encore activé : appliquez la mise à jour de la base de données (admin_workspace).
        </p>
      ) : (
        <ResourceManager key={key} resourceKey={key} resource={resource} rows={(data ?? []) as Row[]} clients={(clients ?? []).map((c) => ({ id: c.id as string, name: c.company_name as string }))} />
      )}
    </AdminShell>
  );
}
