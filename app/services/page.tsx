import { permanentRedirect } from "next/navigation";

import { TreatmentList } from "@/components/site/TreatmentList";
import { TREATMENT_CATEGORIES } from "@/lib/treatments";
import { getTreatments } from "@/lib/treatments-server";

export const dynamic = "force-dynamic";

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { category } = await searchParams;

  // Links from the previous site used ?category=Face and similar names.
  if (typeof category === "string") {
    const wanted = category.toLowerCase();
    const match = TREATMENT_CATEGORIES.find(
      (item) => item.slug === wanted || item.name.toLowerCase() === wanted,
    );

    permanentRedirect(match ? `/services/${match.slug}` : "/services");
  }

  return <TreatmentList treatments={await getTreatments()} />;
}
