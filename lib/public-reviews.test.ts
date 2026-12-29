import { describe, expect, it } from "vitest";

import { isGenuineReview, PUBLIC_REVIEW_COLUMNS } from "./public-reviews";

describe("public reviews", () => {
  it("never exposes the reviewer's email", () => {
    expect(PUBLIC_REVIEW_COLUMNS).not.toContain("email");
  });

  it("drops seeded samples and link spam, keeps real ones", () => {
    expect(
      isGenuineReview({ customer_email: "sample@email.com", comment: "Nice" }),
    ).toBe(false);
    expect(
      isGenuineReview({ comment: "Join our listing https://example.com" }),
    ).toBe(false);
    expect(
      isGenuineReview({ customer_email: null, comment: "Lovely, kind team." }),
    ).toBe(true);
  });
});
