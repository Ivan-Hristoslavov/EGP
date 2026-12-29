"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { FREE_CONSULTATION_HREF } from "@/lib/treatments";

export interface FinderMatch {
  slug: string;
  name: string;
  price: string;
  why: string;
  time: string;
  downtimeDays: number;
}

const downtimes = [
  { value: 0, label: "minimal or no" },
  { value: 1, label: "up to 1 day’s" },
  { value: 3, label: "up to 3 days’" },
];

/** "Show me … treatments with … downtime." */
export function SentenceFinder({
  concerns,
}: {
  concerns: Array<{ id: string; label: string; matches: FinderMatch[] }>;
}) {
  const reduced = useReducedMotion();
  const [concern, setConcern] = useState(concerns[0].id);
  const [days, setDays] = useState(3);
  const current = concerns.find((item) => item.id === concern) ?? concerns[0];
  const matches = current.matches.filter((item) => item.downtimeDays <= days);
  const card =
    "group flex h-full flex-col gap-1.5 rounded-3xl md:gap-3 bg-white p-[clamp(18px,1.48vw,22px)] no-underline transition-[transform,box-shadow] duration-500 ease-egp hover:-translate-y-1.5 hover:shadow-lg";

  return (
    <div className="egp-wrap py-[clamp(33px,3.84vw,56px)]">
      <h2 className="sr-only">Find a treatment</h2>
      <div className="text-[17px] leading-[2.3] tracking-[-0.01em] md:text-lg">
        <label htmlFor="finder-concern">Show me</label>{" "}
        <select
          className="egp-select"
          id="finder-concern"
          value={concern}
          onChange={(event) => setConcern(event.target.value)}
        >
          {concerns.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>{" "}
        <label htmlFor="finder-downtime">treatments with</label>{" "}
        <select
          className="egp-select"
          id="finder-downtime"
          value={days}
          onChange={(event) => setDays(Number(event.target.value))}
        >
          {downtimes.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>{" "}
        <span>downtime.</span>
      </div>
      <ul
        aria-live="polite"
        className="m-0 mt-[clamp(22px,2.96vw,41px)] grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-2 p-0 md:gap-3"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {matches.map((item, index) => (
            <motion.li
              key={`${concern}-${item.slug}`}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              initial={reduced ? false : { opacity: 0, y: 24 }}
              layout={!reduced}
              transition={{
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
                delay: index * 0.06,
              }}
            >
              <Link className={card} href={`/services/${item.slug}`}>
                <span className="flex justify-between gap-4 text-[17px] md:text-base font-medium leading-[1.3] tracking-[-0.01em]">
                  <span>{item.name}</span>
                  <span className="whitespace-nowrap">{item.price}</span>
                </span>
                <span className="line-clamp-2 text-[15px] leading-[1.5] text-muted md:line-clamp-none">
                  {item.why}
                </span>
                <span className="mt-auto pt-1 text-sm md:pt-2 text-muted">
                  {item.time}
                </span>
              </Link>
            </motion.li>
          ))}
          <motion.li key="unsure" layout={!reduced}>
            <Link
              className={`${card} !bg-egp-green text-white`}
              href={FREE_CONSULTATION_HREF}
            >
              <span className="flex justify-between gap-4 text-[17px] md:text-base font-medium leading-[1.3] tracking-[-0.01em]">
                <span>Free Discovery Consultation</span>
                <span>Free</span>
              </span>
              <span className="text-[15px] leading-[1.5] text-[#D5D8D2]">
                Book a complimentary discovery consultation and we’ll design a
                plan around your goals.
              </span>
              <span className="mt-auto pt-1 text-sm md:pt-2 text-[#D5D8D2]">
                15 minutes
              </span>
            </Link>
          </motion.li>
        </AnimatePresence>
      </ul>
    </div>
  );
}
