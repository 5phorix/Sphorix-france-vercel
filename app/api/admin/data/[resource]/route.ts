import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { adminDb } from "@/lib/admin/db";
import { getResource, isUuid, parseRecord, slugify } from "@/lib/admin/resources";
import { getClientPortalAdministrator, isSameOriginRequest } from "@/lib/client-portal/admin";

export const runtime = "nodejs";

type Context = { params: Promise<{ resource: string }> };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

async function handle(request: Request, context: Context, method: "POST" | "PATCH" | "DELETE") {
  if (!isSameOriginRequest(request)) return fail("Origine de la requête invalide.", 403);
  if (!(await getClientPortalAdministrator().catch(() => null))) return fail("Accès administrateur requis.", 403);

  const { resource: key } = await context.params;
  const resource = getResource(key);
  if (!resource) return fail("Rubrique inconnue.", 404);
  if ((method === "POST" && !resource.canCreate) || (method === "DELETE" && !resource.canDelete)) return fail("Action non autorisée.", 405);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return fail("Requête invalide.", 400);
  if (method !== "POST" && !isUuid(body.id)) return fail("Élément introuvable.", 404);

  const table = adminDb().from(resource.table);
  let error;

  if (method === "DELETE") {
    ({ error } = await table.delete().eq("id", body.id as string));
  } else {
    const parsed = parseRecord(resource, body);
    if ("error" in parsed) return fail(parsed.error!, 400);
    const values = parsed.values;
    if (method === "PATCH") {
      ({ error } = await table.update(values).eq("id", body.id as string));
    } else {
      if (key === "blog") values.slug = `${slugify(String(values.title))}-${Date.now().toString(36)}`;
      ({ error } = await table.insert(values));
    }
  }

  if (error) {
    console.error(`Échec sur la rubrique ${key} :`, error);
    return error.code === "23505" ? fail("Cet élément existe déjà (adresse email déjà utilisée ?).", 409) : fail("L’enregistrement a échoué.", 500);
  }
  if (key === "blog") {
    revalidatePath("/blog");
    revalidatePath("/blog/[slug]", "page");
    revalidatePath("/sitemap.xml");
  }
  return NextResponse.json({ ok: true });
}

export const POST = (request: Request, context: Context) => handle(request, context, "POST");
export const PATCH = (request: Request, context: Context) => handle(request, context, "PATCH");
export const DELETE = (request: Request, context: Context) => handle(request, context, "DELETE");
