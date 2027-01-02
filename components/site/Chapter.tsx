"use client";

import type { ReactNode } from "react";

import { useState } from "react";

import { Fold, FoldMark } from "@/components/site/Fold";

/** A titled text: folds away on a phone, always open on larger screens. */
export function Chapter({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  // From the title, so the server and the browser always agree on it.
  const id = `chapter-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const [open, setOpen] = useState(false);

  return (
    <div className="grid rounded-3xl md:gap-y-4 max-md:bg-paper md:grid-cols-[minmax(180px,1fr)_3fr] md:gap-x-10">
      <h2 className="egp-h3 m-0 hidden md:block" data-reveal="up">
        {title}
      </h2>
      <h2 className="m-0 md:hidden">
        <button
          aria-controls={id}
          aria-expanded={open}
          className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3 text-left text-lg font-normal leading-tight tracking-[-0.015em]"
          type="button"
          onClick={() => setOpen(!open)}
        >
          {title}
          <FoldMark open={open} />
        </button>
      </h2>
      <div className="egp-chapter">
        <Fold id={id} open={open}>
          <div className="flex flex-col gap-3 px-5 pb-5 text-base leading-[1.6] md:block md:p-0 md:leading-[1.7] md:[&>*:last-child]:mb-0 md:[&>*]:mb-4 lg:columns-2 lg:gap-x-12">
            {children}
          </div>
        </Fold>
      </div>
    </div>
  );
}
