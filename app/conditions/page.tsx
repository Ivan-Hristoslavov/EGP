import { ConditionList } from "@/components/site/ConditionList";
import { ConsultationPanel } from "@/components/site/ConsultationPanel";
import { PageIntro } from "@/components/site/PageIntro";
import { conditionTreatmentSlugs } from "@/lib/condition-treatments";
import { getConditions } from "@/lib/conditions";

export default async function ConditionsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, conditions] = await Promise.all([
    searchParams,
    getConditions(),
  ]);

  return (
    <>
      <PageIntro title="Conditions" />
      <div className="py-[clamp(19px,2.3vw,38px)]">
        <ConditionList
          conditions={conditions.map(({ treatments, ...item }) => ({
            ...item,
            count: conditionTreatmentSlugs(treatments).length,
          }))}
          initialCategory={category ?? null}
        />
      </div>
      <ConsultationPanel />
    </>
  );
}
