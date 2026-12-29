/**
 * The redesign ships with the clinic's new copy built in, while the database
 * still holds the texts of the previous site. A CMS row only takes over once
 * somebody edits it in the admin panel after this date.
 */
const REDESIGN_COPY_DATE = Date.parse("2026-12-20T00:00:00Z");

export function editedSinceRedesign(
  row: { updated_at?: string | null } | null | undefined,
): boolean {
  return Boolean(
    row?.updated_at && Date.parse(row.updated_at) >= REDESIGN_COPY_DATE,
  );
}
