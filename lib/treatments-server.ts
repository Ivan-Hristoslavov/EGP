import "server-only";

import type { ServiceRow, Treatment, TreatmentCopy } from "@/lib/treatments";

import { cache } from "react";

import copy from "@/content/treatment-copy.json";
import { discountedPriceFromGroup } from "@/lib/booking-pricing";
import { createClient } from "@/lib/supabase/server";
import { mergeTreatments } from "@/lib/treatments";

async function loadServices(): Promise<ServiceRow[]> {
  try {
    const { data, error } = await createClient()
      .from("services")
      .select(
        "slug, name, description, price, duration, downtime_days, category:service_categories!inner(slug, main_tab:main_tabs!inner(slug)), discount_group:discount_groups(discount_percentage, is_active)",
      )
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error) throw error;

    return (data ?? []).map((row: any) => {
      const price = Number(row.price);
      const { discountPercentage, discountedPrice } = discountedPriceFromGroup(
        price,
        row.discount_group,
      );

      return {
        slug: row.slug,
        name: row.name,
        description: row.description,
        price,
        discounted_price: discountedPrice,
        discount_percentage: discountPercentage,
        duration: Number(row.duration),
        downtime_days: row.downtime_days,
        category: { slug: row.category.slug },
        main_tab: { slug: row.category.main_tab.slug },
      };
    });
  } catch (error) {
    console.error("Error loading services:", error);

    return [];
  }
}

/** Every treatment on the menu with live prices. Cached for one request. */
export const getTreatments = cache(
  async (): Promise<Treatment[]> => mergeTreatments(await loadServices()),
);

export function getTreatmentCopy(slug: string): TreatmentCopy | null {
  return (copy as Record<string, TreatmentCopy>)[slug] ?? null;
}

export interface ServiceRecord {
  id: string;
  name: string;
  description: string | null;
  details: string | null;
  benefits: string[] | null;
  preparation: string | null;
  aftercare: string | null;
  duration: number;
  price: number;
  downtime_days: number | null;
  image_url: string | null;
}

/** The full database row of one active service. Cached for one request. */
export const getServiceRecord = cache(
  async (slug: string): Promise<ServiceRecord | null> => {
    const { data, error } = await createClient()
      .from("services")
      .select(
        "id, name, description, details, benefits, preparation, aftercare, duration, price, downtime_days, image_url",
      )
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error) console.error("Error loading service:", error);

    return (data as ServiceRecord | null) ?? null;
  },
);
