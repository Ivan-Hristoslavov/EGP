/**
 * Conditions list their treatments as "Name - £price" with last year's names
 * and prices. Only the name is used, to point at the treatment as it is now.
 */
const TREATMENT_SLUGS: Record<string, string> = {
  "3-step under-eye treatment": "3-step-under-eye-signature-treatment",
  "5-point facelift": "5-point-facelift",
  "body fat burning mesotherapy": "body-fat-burning-mesotherapy",
  "bruxism treatment": "bruxism-grinding",
  "cheek & mid-face filler": "cheek-mid-face-filler",
  "chin filler": "chin-filler",
  "fat freezing treatment": "fat-freezing-abolten",
  "gummy smile treatment": "gummy-smile",
  "injectable mesotherapy": "injectable-mesotherapy",
  "jaw slimming": "jaw-slimming",
  "jawline filler": "jawline-filler",
  "lip enhancement": "lip-enhancement",
  "lip hydration": "lip-hydration",
  "masseter treatment": "jaw-slimming",
  "medical skin peels": "medical-skin-peels",
  "microneedling facial": "microneedling-facial",
  "nasolabial folds filler": "filler-nasolabial-folds",
  "pebble chin treatment": "pebble-chin",
  profhilo: "profhilo",
  "prp treatment": "prp-face",
  "radiofrequency & ultrasound": "rf-ultrasound-tightening",
  sculptra: "sculptra-face",
  "tear trough filler": "tear-trough-filler",
  "ultrasound lift & tighten": "ultrasound-lift-tighten",
  "ultrasound therapy": "ultrasound-lift-tighten",
  "under-eye skin booster": "nctf-under-eye-skin-booster",
};

/** Treatments no longer offered simply drop out of the list. */
export function conditionTreatmentSlugs(treatments: unknown): string[] {
  let list = treatments;

  if (typeof list === "string") {
    try {
      list = JSON.parse(list);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];
  const slugs = list.flatMap((item) => {
    const name = String(item)
      .replace(/\s*-\s*£.*$/, "")
      .trim()
      .toLowerCase();

    return TREATMENT_SLUGS[name] ?? [];
  });

  return slugs.filter((slug, index) => slugs.indexOf(slug) === index);
}

/** Some conditions were saved twice, once with a doubled dash in the address. */
export const cleanSlug = (slug: string) => slug.replace(/-{2,}/g, "-");
