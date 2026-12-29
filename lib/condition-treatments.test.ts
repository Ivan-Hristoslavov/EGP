import { describe, expect, it } from "vitest";

import { cleanSlug, conditionTreatmentSlugs } from "./condition-treatments";

describe("conditionTreatmentSlugs", () => {
  it("maps old names to current treatments and drops the rest", () => {
    expect(
      conditionTreatmentSlugs([
        "Jaw Slimming - £279",
        "Masseter Treatment - £250",
        "IPL Therapy - £250",
        "PRP Treatment - £480",
      ]),
    ).toEqual(["jaw-slimming", "prp-face"]);
    expect(conditionTreatmentSlugs('["Profhilo - £390"]')).toEqual([
      "profhilo",
    ]);
    expect(conditionTreatmentSlugs("broken")).toEqual([]);
  });

  it("cleans doubled dashes", () => {
    expect(cleanSlug("love-handles--flanks")).toBe("love-handles-flanks");
  });
});
