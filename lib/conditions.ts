import "server-only";

import { cleanSlug } from "@/lib/condition-treatments";
import { supabaseAdmin } from "@/lib/supabase";

export interface ConditionSummary {
  slug: string;
  title: string;
  description: string | null;
  category: string;
  treatments: unknown;
}

export async function getConditions(): Promise<ConditionSummary[]> {
  const { data } = await supabaseAdmin
    .from("conditions")
    .select("slug, title, description, category, treatments")
    .eq("is_active", true)
    .order("display_order", { ascending: true });
  const rows = (data ?? []) as ConditionSummary[];
  const slugs = rows.map((row) => row.slug);

  return rows.filter(
    (row) =>
      cleanSlug(row.slug) === row.slug || !slugs.includes(cleanSlug(row.slug)),
  );
}
