"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import {
  FREE_CONSULTATION_HREF,
  TREATMENT_CATEGORIES,
  formatPrice,
  type Treatment,
  type TreatmentCategory,
} from "@/lib/treatments";

const EASE = [0.22, 1, 0.36, 1] as const;
const isEasy = (item: Treatment) =>
  /^none$|minimal/i.test(item.downtimeLabel ?? "");

/** "wrinkles" should find "wrinkle", and word order should not matter. */
function matcher(query: string) {
  const words = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (word.length > 3 ? word.replace(/s$/, "") : word));

  return (item: Treatment) => {
    const category = TREATMENT_CATEGORIES.find((c) => c.slug === item.category);
    const text = [
      item.fullName,
      item.summary,
      category?.name,
      item.keywords.join(" "),
    ]
      .join(" ")
      .toLowerCase();

    return words.every((word) => text.includes(word));
  };
}

function TreatmentCard({ item }: { item: Treatment }) {
  return (
    <Link
      className="group flex h-full flex-col gap-1.5 rounded-3xl md:gap-2 bg-paper p-[clamp(16px,1.63vw,24px)] no-underline transition-[background-color,transform,box-shadow] duration-500 ease-egp hover:-translate-y-1 hover:bg-egp-beige hover:shadow-md"
      href={`/services/${item.slug}`}
    >
      <span className="flex items-baseline justify-between gap-4 text-[17px] md:gap-5 font-medium leading-[1.3] tracking-[-0.01em]">
        <span>{item.name}</span>
        <span className="whitespace-nowrap">
          {item.originalPrice != null && (
            <s className="mr-2 text-[15px] font-normal text-soft">
              {formatPrice(item.originalPrice)}
            </s>
          )}
          {formatPrice(item.price, item.priceFrom)}
        </span>
      </span>
      <span className="line-clamp-2 text-[15px] leading-[1.5] text-muted md:line-clamp-none md:leading-[1.55]">
        {item.summary}
      </span>
      <span className="mt-auto flex flex-wrap gap-1.5 pt-1.5 text-[13px] md:pt-3 md:text-sm text-muted">
        {[item.durationLabel, item.downtimeLabel]
          .filter(Boolean)
          .map((label) => (
            <span
              key={label}
              className="rounded-full bg-white px-2.5 py-1 leading-tight md:px-3 md:py-1.5"
            >
              {label}
            </span>
          ))}
      </span>
    </Link>
  );
}

export function TreatmentList({
  treatments,
  initialCategory = null,
}: {
  treatments: Treatment[];
  initialCategory?: TreatmentCategory | null;
}) {
  const reduced = useReducedMotion();
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState("");
  const [easy, setEasy] = useState(false);
  const searching = query.trim().length > 0;
  const current = TREATMENT_CATEGORIES.find((item) => item.slug === category);

  const groups = useMemo(() => {
    const matches = matcher(query);
    const shown = treatments.filter(
      (item) =>
        matches(item) &&
        (!easy || isEasy(item)) &&
        (searching || !category || item.category === category),
    );

    return TREATMENT_CATEGORIES.map((group) => ({
      ...group,
      items: shown.filter((item) => item.category === group.slug),
    })).filter((group) => group.items.length > 0);
  }, [treatments, query, searching, easy, category]);

  const total = groups.reduce((sum, group) => sum + group.items.length, 0);

  const pick = (next: TreatmentCategory | null) => {
    setCategory(next);
    setQuery("");
    window.history.replaceState(
      null,
      "",
      next ? `/services/${next}` : "/services",
    );
  };

  return (
    <>
      <section className="egp-panel bg-egp-beige">
        <div className="mx-auto max-w-[1240px] pb-[clamp(19px,2.22vw,33px)] pt-[clamp(27px,3.52vw,54px)]">
          <div className="px-[clamp(16px,2.52vw,30px)]">
            <h1 className="egp-rise m-0 text-balance text-[clamp(28px,3vw,40px)] font-light leading-none tracking-[-0.04em]">
              {current?.name ?? "Our treatments"}
            </h1>
            {current?.note && (
              <p
                className="egp-lead egp-rise mb-0 mt-4"
                style={{ "--i": 1 } as React.CSSProperties}
              >
                {current.note}
              </p>
            )}
            <label
              className="egp-rise mt-[clamp(19px,2.22vw,33px)] flex min-h-[52px] md:min-h-[54px] items-center gap-4 rounded-full bg-white px-6 shadow-sm transition-shadow focus-within:shadow-lg focus-within:ring-2 focus-within:ring-egp-green sm:px-8"
              style={{ "--i": 2 } as React.CSSProperties}
            >
              <Search
                aria-hidden="true"
                className="h-5 w-5 shrink-0"
                strokeWidth={1.5}
              />
              <span className="sr-only">Search treatments</span>
              <input
                className="w-full min-w-0 border-0 bg-transparent text-[clamp(16px,1.25vw,18px)] font-light tracking-[-0.02em] text-ink outline-none placeholder:text-soft"
                placeholder="Search treatments"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
          </div>
          <div
            aria-label="Filter by category"
            className="egp-rail mt-3 md:mt-5 px-[clamp(16px,2.52vw,30px)] py-1 lg:flex-wrap"
            role="group"
          >
            {[null, ...TREATMENT_CATEGORIES].map((item) => (
              <button
                key={item?.slug ?? "all"}
                aria-pressed={!searching && category === (item?.slug ?? null)}
                className="egp-chip"
                type="button"
                onClick={() => pick(item?.slug ?? null)}
              >
                {item?.name ?? "All"}
                <span className="text-[13px] opacity-70">
                  {item
                    ? treatments.filter((t) => t.category === item.slug).length
                    : treatments.length}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="egp-wrap pb-[clamp(44px,5.12vw,77px)] pt-[clamp(16px,1.78vw,27px)]">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 md:gap-x-8">
          <p aria-live="polite" className="m-0 text-sm md:text-base">
            {total} {total === 1 ? "treatment" : "treatments"}
            {searching && ` for “${query.trim()}”`}
          </p>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm md:gap-3 md:text-base">
            <span>Minimal or no downtime</span>
            <input
              checked={easy}
              className="peer sr-only"
              role="switch"
              type="checkbox"
              onChange={(event) => setEasy(event.target.checked)}
            />
            <span
              aria-hidden="true"
              className="relative h-8 w-14 rounded-full bg-line transition-colors duration-300 after:absolute after:left-1 after:top-1 after:h-6 after:w-6 after:rounded-full after:bg-white after:shadow after:transition-transform after:duration-300 after:ease-egp peer-checked:bg-egp-green peer-checked:after:translate-x-6 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-egp-green"
            />
          </label>
        </div>

        {groups.map((group) => (
          <div key={group.slug} className="pt-[clamp(19px,2.22vw,36px)]">
            {(!current || searching) && (
              <h2 className="m-0 mb-3 md:mb-5 text-[clamp(20px,1.8vw,24px)] font-light tracking-[-0.03em]">
                {group.name}
              </h2>
            )}
            <ul className="m-0 grid list-none gap-2 md:gap-3 p-0 md:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence initial={false} mode="popLayout">
                {group.items.map((item) => (
                  <motion.li
                    key={item.slug}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    initial={reduced ? false : { opacity: 0, y: 18 }}
                    layout={reduced ? false : "position"}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <TreatmentCard item={item} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        ))}

        {total === 0 && (
          <div className="mt-8 flex flex-col items-start gap-5 rounded-4xl bg-paper p-[clamp(19px,2.96vw,41px)]">
            <p className="m-0 max-w-[28em] text-lg font-light leading-normal">
              Book a complimentary discovery consultation and we’ll design a
              plan around your goals.
            </p>
            <Link className="egp-btn" href={FREE_CONSULTATION_HREF}>
              Book a free consultation
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
