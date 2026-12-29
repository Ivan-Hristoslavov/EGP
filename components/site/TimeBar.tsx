/**
 * The three stages of a treatment on one line: duration, downtime and how long
 * results last. Stages without a confirmed value are left out.
 */
export function TimeBar({
  clinic,
  recovery,
  results,
  large = false,
}: {
  clinic: string | null;
  recovery: string | null;
  results: string | null;
  large?: boolean;
}) {
  const stages = [
    { label: "Duration", value: clinic, colour: "bg-ink", grow: 1.25 },
    { label: "Downtime", value: recovery, colour: "bg-sage", grow: 1.4 },
    { label: "Results Last", value: results, colour: "bg-sand", grow: 2.2 },
  ].filter((stage) => stage.value);

  return (
    <dl
      className="m-0 grid w-full gap-x-2 self-start"
      style={{
        gridTemplateColumns: stages
          .map((stage) => `minmax(min-content, ${stage.grow}fr)`)
          .join(" "),
      }}
    >
      {stages.map((stage, index) => (
        <div key={stage.label} className="min-w-0">
          <div
            aria-hidden="true"
            className={`egp-grow-x rounded-full ${large ? "h-3" : "h-2"} ${stage.colour}`}
            style={{ "--i": index } as React.CSSProperties}
          />
          <dt className="whitespace-nowrap pt-3.5 text-sm text-soft">
            {stage.label}
          </dt>
          <dd
            className={`m-0 mt-1 font-medium leading-[1.4] ${large ? "text-base sm:text-xl" : "text-base"}`}
          >
            {stage.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
