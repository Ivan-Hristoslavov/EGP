const tones: Record<string, string> = {
  confirmed:
    "bg-success-100 text-success-800 dark:bg-success-100 dark:text-success-800",
  scheduled:
    "bg-success-100 text-success-800 dark:bg-success-100 dark:text-success-800",
  completed: "bg-brand-100 text-brand-800 dark:bg-brand-600 dark:text-white",
  pending:
    "bg-warning-100 text-warning-900 dark:bg-warning-100 dark:text-warning-800",
  cancelled:
    "bg-danger-100 text-danger-800 dark:bg-danger-100 dark:text-danger-800",
};

/** One look for a booking status everywhere in the admin. */
export function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex min-h-[28px] items-center rounded-full px-3 text-[13px] font-medium capitalize ${tones[status] ?? "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100"}`}
    >
      {status}
    </span>
  );
}
