/** Pure helpers behind the booking page: which times can be offered, and by whom. */

export type DayAvailability = {
  status: string;
  availableSlots?: string[];
};

export type MemberAvailability = {
  memberId: string;
  days: Record<string, DayAvailability>;
};

/** Bookable times of one day, each with the practitioners who are free then. */
export type OpenDay = { date: string; slots: Record<string, string[]> };

/** Days with at least one free time, in order, across the given practitioners. */
export function mergeAvailability(members: MemberAvailability[]): OpenDay[] {
  const merged = new Map<string, Record<string, string[]>>();

  for (const { memberId, days } of members) {
    for (const [date, day] of Object.entries(days)) {
      if (day.status !== "available" || !day.availableSlots?.length) continue;
      const slots = merged.get(date) ?? {};

      for (const time of day.availableSlots) {
        slots[time] = [...(slots[time] ?? []), memberId];
      }
      merged.set(date, slots);
    }
  }

  return Array.from(merged, ([date, slots]) => ({ date, slots })).sort((a, b) =>
    a.date.localeCompare(b.date),
  );
}

/**
 * Who takes a booking when the client has no preference: of the practitioners
 * free at that time, the one with the most free time left that day.
 */
export function assignMember(day: OpenDay, time: string): string | null {
  const free = day.slots[time] ?? [];
  const load = (id: string) =>
    Object.values(day.slots).filter((ids) => ids.includes(id)).length;

  return free.reduce<string | null>(
    (best, id) => (best === null || load(id) > load(best) ? id : best),
    null,
  );
}

export function addMinutes(time: string, minutes: number): string {
  const [hours, mins] = time.split(":").map(Number);
  const total = (hours * 60 + mins + minutes) % (24 * 60);

  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** Local calendar date, free of UTC shifts. */
export function toDateKey(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function formatDay(
  key: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Date(`${key}T12:00:00`).toLocaleDateString("en-GB", options);
}

export type DepositConfig = {
  enabled: boolean;
  type: "percentage" | "fixed";
  percentage: number;
  fixedAmount: number | null;
};

const round = (value: number) => Math.round(value * 100) / 100;

/** Deposit to take now, or 0 when paying in full is the only choice. */
export function depositFor(total: number, config: DepositConfig): number {
  if (!config.enabled || total <= 0) return 0;
  const deposit =
    config.type === "fixed" && config.fixedAmount != null
      ? config.fixedAmount
      : round((total * config.percentage) / 100);

  return deposit > 0 && deposit < total ? deposit : 0;
}
