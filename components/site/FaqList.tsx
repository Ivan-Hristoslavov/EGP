"use client";

import type { FaqEntry } from "@/lib/home-data";

import { useId, useState } from "react";

import { Fold, FoldMark } from "@/components/site/Fold";

export function FaqList({
  items,
  more = [],
  initialOpen = 0,
}: {
  items: FaqEntry[];
  /** Further questions, kept behind a "More questions" button. */
  more?: FaqEntry[];
  initialOpen?: number | null;
}) {
  const id = useId();
  const [open, setOpen] = useState<number | null>(initialOpen);
  const [all, setAll] = useState(false);
  const shown = all ? [...items, ...more] : items;
  const half = Math.ceil(shown.length / 2);

  return (
    <div>
      {/* Two separate columns, so an open answer never leaves a hole beside it. */}
      <div className="grid items-start gap-2 md:gap-2.5 lg:grid-cols-2">
        {[shown.slice(0, half), shown.slice(half)].map((column, side) => (
          <div key={side} className="flex flex-col gap-2 md:gap-2.5">
            {column.map((item, position) => {
              const index = side * half + position;
              const isOpen = open === index;

              return (
                <div
                  key={item.question}
                  className={`rounded-3xl transition-colors duration-500 ease-egp ${isOpen ? "bg-egp-beige-lighter" : "bg-paper hover:bg-egp-beige-lighter"}`}
                >
                  <h3 className="m-0">
                    <button
                      aria-controls={`${id}-${index}`}
                      aria-expanded={isOpen}
                      className="flex w-full justify-between gap-4 px-[clamp(16px,1.72vw,24px)] py-4 text-left md:py-5 text-base font-medium leading-[1.4]"
                      type="button"
                      onClick={() => setOpen(isOpen ? null : index)}
                    >
                      {item.question}
                      <FoldMark open={isOpen} />
                    </button>
                  </h3>
                  <Fold id={`${id}-${index}`} open={isOpen}>
                    <p className="m-0 whitespace-pre-line px-[clamp(16px,1.72vw,24px)] pb-5 md:pb-6 text-base text-muted leading-[1.65]">
                      {item.answer}
                    </p>
                  </Fold>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {more.length > 0 && !all && (
        <button
          className="egp-link ml-[clamp(16px,1.72vw,24px)] mt-3"
          type="button"
          onClick={() => setAll(true)}
        >
          <span>More questions</span>
        </button>
      )}
    </div>
  );
}
