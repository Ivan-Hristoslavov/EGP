"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export interface ConditionCard {
  slug: string;
  title: string;
  description: string | null;
  category: string;
  count: number;
}

const filters = [
  { value: null, label: "All" },
  { value: "Face Conditions", label: "Face" },
  { value: "Body Conditions", label: "Body" },
];

export function ConditionList({
  conditions,
  initialCategory = null,
}: {
  conditions: ConditionCard[];
  initialCategory?: string | null;
}) {
  const reduced = useReducedMotion();
  const [category, setCategory] = useState(
    filters.some((item) => item.value === initialCategory)
      ? initialCategory
      : null,
  );
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = conditions.filter(
    (item) =>
      (!category || item.category === category) &&
      words.every((word) =>
        `${item.title} ${item.description}`.toLowerCase().includes(word),
      ),
  );

  return (
    <div className="egp-wrap">
      <div className="mb-[clamp(16px,1.92vw,30px)] flex flex-wrap items-center gap-3">
        <label className="flex min-h-[54px] min-w-[min(100%,320px)] flex-1 items-center gap-3.5 rounded-full bg-paper px-6 focus-within:ring-2 focus-within:ring-egp-green">
          <Search
            aria-hidden="true"
            className="h-5 w-5 shrink-0"
            strokeWidth={1.5}
          />
          <span className="sr-only">Search conditions</span>
          <input
            className="w-full min-w-0 border-0 bg-transparent text-base text-ink outline-none placeholder:text-soft"
            placeholder="Search conditions"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div aria-label="Area" className="flex gap-2" role="group">
          {filters.map((item) => (
            <button
              key={item.label}
              aria-pressed={category === item.value}
              className="egp-chip !bg-paper aria-pressed:!bg-egp-green"
              type="button"
              onClick={() => setCategory(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((item) => (
            <motion.li
              key={item.slug}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              initial={reduced ? false : { opacity: 0, scale: 0.97 }}
              layout={!reduced}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                className="group flex h-full flex-col justify-between gap-4 md:gap-8 rounded-4xl bg-paper p-[clamp(18px,1.63vw,25px)] no-underline transition-colors duration-500 ease-egp hover:bg-egp-beige"
                href={`/conditions/${item.slug}`}
              >
                <span>
                  <span className="flex items-start justify-between gap-4">
                    <span className="text-balance text-[clamp(17px,1.4vw,20px)] font-light leading-[1.2] tracking-[-0.025em]">
                      {item.title}
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="mt-1 h-5 w-5 shrink-0 transition-transform duration-500 ease-egp group-hover:rotate-45"
                      strokeWidth={1.5}
                    />
                  </span>
                  <span className="mt-3 block leading-[1.6] text-muted">
                    {item.description}
                  </span>
                </span>
                {item.count > 0 && (
                  <span className="text-sm">
                    {item.count} {item.count === 1 ? "treatment" : "treatments"}
                  </span>
                )}
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {shown.length === 0 && (
        <p className="m-0 rounded-4xl bg-paper p-8">No conditions found.</p>
      )}
    </div>
  );
}
