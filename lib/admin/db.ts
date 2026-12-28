import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/** Client serveur sans typage de table : les tables sont choisies dans la liste fermée des rubriques. */
export const adminDb = () => createSupabaseAdminClient() as unknown as SupabaseClient;
