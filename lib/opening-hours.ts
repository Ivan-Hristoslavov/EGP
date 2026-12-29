const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

/** Monday first, as printed on the site. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];

export interface WorkingHoursRow {
  day_of_week: number;
  start_time: string | null;
  end_time: string | null;
  is_working_day: boolean;
}

export interface OpeningHoursLine {
  label: string;
  hours: string;
  open: boolean;
  /** Days of the week covered by this line (0 = Sunday). */
  days: number[];
}

const short = (time: string) => time.slice(0, 5);

/** One line per day, with neighbouring days that share hours folded together. */
export function formatOpeningHours(
  rows: WorkingHoursRow[],
): OpeningHoursLine[] {
  if (!rows.length) return [];
  const lines: OpeningHoursLine[] = [];

  for (const day of WEEK) {
    const row = rows.find((item) => item.day_of_week === day);
    const open = Boolean(
      row?.is_working_day && row.start_time && row.end_time,
    );
    const hours = open
      ? `${short(row!.start_time!)}–${short(row!.end_time!)}`
      : "Closed";
    const last = lines[lines.length - 1];

    if (last && last.hours === hours) {
      last.days.push(day);
      last.label = `${DAYS[last.days[0]]} to ${DAYS[day]}`;
    } else {
      lines.push({ label: DAYS[day], hours, open, days: [day] });
    }
  }

  return lines;
}
