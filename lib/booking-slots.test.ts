import { describe, expect, it } from "vitest";

import {
  addMinutes,
  assignMember,
  depositFor,
  mergeAvailability,
  toDateKey,
} from "./booking-slots";

const days = mergeAvailability([
  {
    memberId: "galina",
    days: {
      "2027-01-08": { status: "available", availableSlots: ["10:00"] },
      "2027-01-07": { status: "available", availableSlots: ["10:00", "10:15"] },
      "2027-01-09": { status: "closed", availableSlots: [] },
    },
  },
  {
    memberId: "eli",
    days: { "2027-01-07": { status: "available", availableSlots: ["10:15"] } },
  },
]);

describe("mergeAvailability", () => {
  it("keeps only open days, in order, with who is free", () => {
    expect(days.map((day) => day.date)).toEqual(["2027-01-07", "2027-01-08"]);
    expect(days[0].slots).toEqual({
      "10:00": ["galina"],
      "10:15": ["galina", "eli"],
    });
  });
});

describe("assignMember", () => {
  it("only assigns somebody who is free, preferring the emptier diary", () => {
    expect(assignMember(days[0], "10:00")).toBe("galina");
    expect(assignMember(days[0], "10:15")).toBe("galina");
    expect(assignMember(days[0], "18:00")).toBeNull();
  });
});

describe("helpers", () => {
  it("adds minutes and formats local dates", () => {
    expect(addMinutes("10:45", 90)).toBe("12:15");
    expect(toDateKey(new Date(2027, 0, 7, 0, 5))).toBe("2027-01-07");
  });

  it("offers a deposit only when it is less than the total", () => {
    const config = {
      enabled: true,
      type: "percentage" as const,
      percentage: 50,
      fixedAmount: null,
    };

    expect(depositFor(159, config)).toBe(79.5);
    expect(depositFor(0, config)).toBe(0);
    expect(depositFor(159, { ...config, enabled: false })).toBe(0);
    expect(
      depositFor(50, { ...config, type: "fixed", fixedAmount: 50 }),
    ).toBe(0);
  });
});
