import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { faqRewrites, generalFaqs, treatmentFaqs } from "@/content/faq";
import about from "@/content/about.json";
import copy from "@/content/treatment-copy.json";
import entries from "@/content/treatments.json";
import { ANTI_WRINKLE_AREA_SLUGS } from "@/lib/treatments";

describe("clinic wording", () => {
  it("keeps every summary an exact sentence of the treatment's own text", () => {
    const pages = copy as Record<string, { intro: string[] }>;

    for (const entry of entries) {
      expect(pages[entry.slug].intro.join("\n")).toContain(entry.summary);
    }
  });

  it("has no placeholder or internal question left in", () => {
    const text = readFileSync("content/home.ts", "utf8") + JSON.stringify(copy);

    expect(text).not.toMatch(/EGP:|Question:|lorem|TBC|TODO/i);
  });

  it("sells 1, 2 and 3 areas as booking options, never as related treatments", () => {
    const slugs = new Set(entries.map((entry) => entry.slug));

    for (const entry of entries) {
      expect(entry.related.length, entry.slug).toBeGreaterThanOrEqual(3);
      for (const other of entry.related) {
        expect(slugs.has(other), other).toBe(true);
        expect(ANTI_WRINKLE_AREA_SLUGS).not.toContain(other);
        expect(other).not.toBe(entry.slug);
      }
    }
  });

  it("keeps marketing repeats out of the page texts", () => {
    const home = readFileSync("content/home.ts", "utf8").replace(
      /\/\*[\s\S]*?\*\//g,
      "",
    );

    expect(home + JSON.stringify(copy)).not.toMatch(/bespoke|luxur/i);
    expect(JSON.stringify(about).match(/bespoke|luxur/gi)).toHaveLength(1);
  });

  it("promises nothing in the questions and answers", () => {
    const entriesOf = [
      ...Object.values(faqRewrites),
      ...Object.values(treatmentFaqs).flat(),
      ...generalFaqs,
    ];

    for (const { question, answer } of entriesOf) {
      expect(`${question} ${answer}`).not.toMatch(
        /—|dramatic|guarantee|absolutely|permanent/i,
      );
    }
  });
});
