import type { ReactNode } from "react";

/** Content that opens and closes by animating its own height. */
export function Fold({
  open,
  id,
  children,
}: {
  open: boolean;
  id?: string;
  children: ReactNode;
}) {
  return (
    <div className="egp-fold" data-open={open} id={id}>
      <div>{children}</div>
    </div>
  );
}

/** Plus that turns into a minus. */
export function FoldMark({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="relative mt-1 block h-4 w-4 shrink-0 self-start"
    >
      <span className="absolute left-0 top-1/2 h-px w-full bg-current" />
      <span
        className={`absolute left-0 top-1/2 h-px w-full bg-current transition-transform duration-500 ease-egp ${open ? "rotate-0" : "rotate-90"}`}
      />
    </span>
  );
}
