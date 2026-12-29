import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import copy from "@/content/treatment-copy.json";
import entries from "@/content/treatments.json";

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
});
