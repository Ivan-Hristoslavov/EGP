"use client";

import type { BookableService } from "./BookingFlow";

import { useEffect, useMemo, useState } from "react";
import { Check, Plus, Search } from "lucide-react";

import { TREATMENT_CATEGORIES, formatPrice } from "@/lib/treatments";

/** The menu inside the booking page: search, filter, tap to add or remove. */
export function ServicePicker({
  services,
  chosen,
  onToggle,
}: {
  services: BookableService[];
  chosen: string[];
  onToggle: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [limit, setLimit] = useState(8);

  useEffect(() => setLimit(8), [query, category]);

  const shown = useMemo(() => {
    const words = query
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => (word.length > 3 ? word.replace(/s$/, "") : word));

    return services.filter(
      (service) =>
        (words.length > 0 || !category || service.category === category) &&
        words.every((word) => service.search.includes(word)),
    );
  }, [services, query, category]);

  return (
    <div>
      <label className="flex min-h-[50px] items-center gap-3.5 rounded-full bg-paper px-6 focus-within:ring-2 focus-within:ring-egp-green">
        <Search
          aria-hidden="true"
          className="h-5 w-5 shrink-0"
          strokeWidth={1.5}
        />
        <span className="sr-only">Search treatments</span>
        <input
          className="w-full min-w-0 border-0 bg-transparent text-base text-ink outline-none placeholder:text-soft"
          placeholder="Search treatments"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div
        aria-label="Filter by category"
        className="egp-rail -mx-[clamp(16px,2.22vw,33px)] mt-3 px-[clamp(16px,2.22vw,33px)] py-1"
        role="group"
      >
        {[null, ...TREATMENT_CATEGORIES].map((item) => {
          const slug = item?.slug ?? null;

          if (slug && !services.some((service) => service.category === slug)) {
            return null;
          }

          return (
            <button
              key={slug ?? "all"}
              aria-pressed={!query.trim() && category === slug}
              className="egp-chip !bg-paper aria-pressed:!bg-egp-green"
              type="button"
              onClick={() => {
                setCategory(slug);
                setQuery("");
              }}
            >
              {item?.name ?? "All"}
            </button>
          );
        })}
      </div>
      <ul className="m-0 mt-4 flex list-none flex-col gap-2 p-0">
        {shown.slice(0, limit).map((service) => {
          const active = chosen.includes(service.id);

          return (
            <li key={service.id}>
              <button
                aria-pressed={active}
                className={`flex w-full items-center gap-4 rounded-3xl px-5 py-3 text-left transition-colors duration-300 ease-egp ${active ? "bg-egp-green text-white" : "bg-paper hover:bg-egp-beige"}`}
                type="button"
                onClick={() => onToggle(service.id)}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-medium leading-snug">
                    {service.label}
                  </span>
                  <span
                    className={`block pt-1 text-sm ${active ? "text-white/80" : "text-muted"}`}
                  >
                    {service.duration} min
                  </span>
                </span>
                <span className="whitespace-nowrap text-right text-base font-medium">
                  {service.originalPrice != null && (
                    <s className="mr-2 text-sm font-normal opacity-70">
                      {formatPrice(service.originalPrice)}
                    </s>
                  )}
                  {formatPrice(service.price)}
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${active ? "bg-white text-egp-green" : "bg-white text-ink"}`}
                >
                  {active ? (
                    <Check className="h-4 w-4" strokeWidth={2} />
                  ) : (
                    <Plus className="h-4 w-4" strokeWidth={1.5} />
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {shown.length > limit && (
        <button
          className="egp-link mt-2"
          type="button"
          onClick={() => setLimit(shown.length)}
        >
          <span>Show all {shown.length}</span>
        </button>
      )}
      {shown.length === 0 && (
        <p className="m-0 mt-4 rounded-3xl bg-paper p-6">
          No treatments found.
        </p>
      )}
    </div>
  );
}
