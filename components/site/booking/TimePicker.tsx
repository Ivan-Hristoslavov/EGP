"use client";

import type { OpenDay } from "@/lib/booking-slots";

import { useState } from "react";

import { formatDay } from "@/lib/booking-slots";

const periods = [
  { label: "Morning", from: "00:00", to: "12:00" },
  { label: "Afternoon", from: "12:00", to: "17:00" },
  { label: "Evening", from: "17:00", to: "24:00" },
];

/** Open days on one sliding line, then the free times of the chosen day. */
export function TimePicker({
  days,
  date,
  time,
  onDate,
  onTime,
}: {
  days: OpenDay[];
  date: string;
  time: string;
  onDate: (date: string) => void;
  onTime: (time: string) => void;
}) {
  const [everySlot, setEverySlot] = useState(false);
  const times = Object.keys(
    days.find((day) => day.date === date)?.slots ?? {},
  ).sort();
  // Quarter-hour starts make a long list; lead with the round ones.
  const dense = times.length > 14;
  const shown =
    dense && !everySlot
      ? times.filter((slot) => /:(00|30)$/.test(slot) || slot === time)
      : times;

  return (
    <div>
      <div
        aria-label="Date"
        className="egp-rail -mx-[clamp(16px,2.22vw,33px)] px-[clamp(16px,2.22vw,33px)] py-1"
        role="group"
      >
        {days.map((day) => {
          const active = day.date === date;

          return (
            <button
              key={day.date}
              aria-label={formatDay(day.date, {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
              aria-pressed={active}
              className={`flex w-[84px] shrink-0 flex-col items-center gap-1 rounded-3xl py-4 transition-colors duration-300 ease-egp ${active ? "bg-egp-green text-white" : "bg-paper hover:bg-egp-beige"}`}
              type="button"
              onClick={() => onDate(day.date)}
            >
              <span className="text-sm">
                {formatDay(day.date, { weekday: "short" })}
              </span>
              <span className="text-[22px] font-light leading-none">
                {formatDay(day.date, { day: "numeric" })}
              </span>
              <span className="text-sm">
                {formatDay(day.date, { month: "short" })}
              </span>
            </button>
          );
        })}
      </div>
      {periods.map((period) => {
        const slots = shown.filter(
          (slot) => slot >= period.from && slot < period.to,
        );

        if (slots.length === 0) return null;

        return (
          <div key={period.label} className="mt-6">
            <h3 className="m-0 mb-3 text-sm font-medium text-muted">
              {period.label}
            </h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2">
              {slots.map((slot) => (
                <button
                  key={slot}
                  aria-pressed={slot === time}
                  className={`min-h-[48px] rounded-full text-base font-medium transition-colors duration-300 ease-egp ${slot === time ? "bg-egp-green text-white" : "bg-paper hover:bg-egp-beige"}`}
                  type="button"
                  onClick={() => onTime(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {dense && (
        <button
          className="egp-link mt-3"
          type="button"
          onClick={() => setEverySlot((value) => !value)}
        >
          <span>{everySlot ? "Show fewer times" : "Show every time"}</span>
        </button>
      )}
    </div>
  );
}
