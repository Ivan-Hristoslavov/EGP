"use client";

/** Most booked treatments, longest bar first. */
export function DashboardServiceDistributionChart({
  data,
}: {
  data: { name: string; count: number }[];
}) {
  const rows = data
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);
  const most = rows[0]?.count ?? 1;

  return (
    <section className="h-full rounded-4xl bg-egp-beige p-[clamp(14px,2.2vw,34px)] text-ink dark:bg-gray-800 dark:text-white">
      <h2 className="m-0 text-[clamp(22px,2vw,28px)] font-light tracking-[-0.025em]">
        Most booked
      </h2>
      <p className="m-0 mt-1 text-sm">Last 30 days</p>
      {rows.length === 0 ? (
        <p className="m-0 py-12 text-center">No bookings yet.</p>
      ) : (
        <ol className="m-0 mt-6 list-none space-y-4 p-0">
          {rows.map((row, index) => (
            <li key={row.name}>
              <p className="m-0 flex justify-between gap-4">
                <span className="truncate">{row.name}</span>
                <span className="font-medium tabular-nums">{row.count}</span>
              </p>
              <span className="mt-2 block h-2.5 overflow-hidden rounded-full bg-white/60 dark:bg-gray-700">
                <span
                  className="egp-grow-x block h-full rounded-full bg-egp-green dark:bg-sand"
                  style={
                    {
                      width: `${(row.count / most) * 100}%`,
                      "--i": index,
                    } as React.CSSProperties
                  }
                />
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
