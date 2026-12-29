import { describe, expect, it } from "vitest";

import {
  bookingHref,
  formatPrice,
  mergeTreatments,
  treatmentEntries,
  type ServiceRow,
} from "./treatments";

import copy from "@/content/treatment-copy.json";

const service = (over: Partial<ServiceRow>): ServiceRow => ({
  slug: "jawline-filler",
  name: "Jawline",
  description: null,
  price: 550,
  discounted_price: null,
  discount_percentage: null,
  duration: 45,
  downtime_days: 2,
  category: { slug: "fillers" },
  main_tab: { slug: "book-now" },
  ...over,
});

describe("mergeTreatments", () => {
  it("shows the price the booking flow will charge", () => {
    const merged = mergeTreatments([service({})]);
    const jawline = merged.find((t) => t.slug === "jawline-filler")!;

    expect(jawline.price).toBe(550);
    expect(jawline.bookable).toBe(true);
  });

  it("applies an active discount", () => {
    const merged = mergeTreatments([
      service({ discounted_price: 440, discount_percentage: 20 }),
    ]);
    const jawline = merged.find((t) => t.slug === "jawline-filler")!;

    expect([jawline.price, jawline.originalPrice]).toEqual([440, 550]);
  });

  it("sends treatments missing from the database to a consultation", () => {
    const flip = mergeTreatments([]).find((t) => t.slug === "lip-flip")!;

    expect(flip.bookable).toBe(false);
    expect(bookingHref(flip)).toContain("free-discovery-consultation");
  });

  it("adds new admin services but not retired or by-condition ones", () => {
    const slugs = mergeTreatments([
      service({ slug: "brand-new" }),
      service({ slug: "brow-lift" }),
      service({ slug: "some-concern", main_tab: { slug: "by-condition" } }),
    ]).map((t) => t.slug);

    expect(slugs).toContain("brand-new");
    expect(slugs).not.toContain("brow-lift");
    expect(slugs).not.toContain("some-concern");
  });
});

describe("treatment content", () => {
  it("has copy for every entry and resolvable related links", () => {
    const slugs = treatmentEntries.map((entry) => entry.slug);

    expect(Array.from(new Set(slugs))).toHaveLength(slugs.length);
    for (const entry of treatmentEntries) {
      expect(copy).toHaveProperty([entry.slug]);
      for (const related of entry.related) expect(slugs).toContain(related);
    }
  });

  it("never publishes the clinic's internal notes", () => {
    const text = JSON.stringify(copy);

    expect(text).not.toMatch(/EGP:|Question:|Suggestion|website team/i);
  });
});

describe("formatPrice", () => {
  it.each([
    [0, false, "Free"],
    [1050, false, "£1,050"],
    [199, true, "From £199"],
  ])("formats %s", (price, from, expected) => {
    expect(formatPrice(price, from)).toBe(expected);
  });
});
