import type { ReactNode } from "react";

/** Opening panel shared by the quieter pages. */
export function PageIntro({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="egp-panel bg-egp-beige">
      <div className="egp-wrap grid gap-x-16 gap-y-6 pb-[clamp(27px,3.84vw,61px)] pt-[clamp(30px,4.48vw,70px)] lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <h1 className="egp-h1 egp-rise m-0">{title}</h1>
        {children && <div className="egp-rise">{children}</div>}
      </div>
    </section>
  );
}
