import { describe, expect, it } from "vitest";

import { formatOpeningHours } from "./opening-hours";

const day = (
  day_of_week: number,
  start: string,
  end: string,
  is_working_day = true,
) => ({ day_of_week, start_time: start, end_time: end, is_working_day });

describe("formatOpeningHours", () => {
  it("starts on Monday and folds neighbouring days with the same hours", () => {
    const lines = formatOpeningHours([
      day(0, "10:00:00", "16:00:00", false),
      day(1, "10:00:00", "18:00:00"),
      day(2, "10:00:00", "18:00:00"),
      day(3, "10:00:00", "18:00:00"),
      day(4, "10:00:00", "19:00:00"),
      day(5, "10:00:00", "16:00:00"),
      day(6, "09:00:00", "14:00:00"),
    ]);

    expect(lines.map((line) => `${line.label} ${line.hours}`)).toEqual([
      "Monday to Wednesday 10:00–18:00",
      "Thursday 10:00–19:00",
      "Friday 10:00–16:00",
      "Saturday 09:00–14:00",
      "Sunday Closed",
    ]);
  });

  it("returns nothing when hours could not be loaded", () => {
    expect(formatOpeningHours([])).toEqual([]);
  });
});
