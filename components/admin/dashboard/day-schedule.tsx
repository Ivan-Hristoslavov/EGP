"use client";

import type { PractitionerBadge } from "@/lib/calendar-practitioners";

import { useMemo } from "react";
import {
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from "@heroui/react";
import { Eye, MoreHorizontal, Trash2 } from "lucide-react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "framer-motion";

import { PractitionerAvatar } from "@/components/admin/calendar/practitioner-avatar";
import { StatusPill } from "@/components/admin/status-pill";
import { toDateKey } from "@/lib/booking-slots";

export interface ScheduleBooking {
  id: string;
  customer_name: string;
  service: string;
  date: string;
  time: string;
  status: string;
  payment_status: string;
  amount: number;
  team_member_id?: string | null;
}

export function DaySchedule<T extends ScheduleBooking>({
  bookings,
  selected,
  onSelect,
  practitionerOf,
  onView,
  onDelete,
}: {
  bookings: T[];
  selected: string;
  onSelect: (date: string) => void;
  practitionerOf: (booking: T) => PractitionerBadge | null;
  onView: (booking: T) => void;
  onDelete: (booking: T) => void;
}) {
  const reduced = useReducedMotion();
  const counts = useMemo(() => {
    const map = new Map<string, number>();

    for (const booking of bookings) {
      if (booking.status === "cancelled") continue;
      map.set(booking.date, (map.get(booking.date) ?? 0) + 1);
    }

    return map;
  }, [bookings]);
  const days = useMemo(
    () =>
      Array.from({ length: 14 }, (_, offset) => {
        const date = new Date();

        date.setDate(date.getDate() + offset);

        return date;
      }),
    [],
  );
  const shown = bookings
    .filter((booking) => booking.date === selected)
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <section className="min-w-0 rounded-4xl bg-white p-[clamp(14px,2vw,32px)] dark:bg-gray-800">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 text-[clamp(22px,2vw,28px)] font-light tracking-[-0.025em]">
          Schedule
        </h2>
        <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
          Go to
          <input
            className="h-11 rounded-full border-0 bg-paper px-4 text-ink dark:bg-gray-700 dark:text-white"
            type="date"
            value={selected}
            onChange={(event) =>
              event.target.value && onSelect(event.target.value)
            }
          />
        </label>
      </div>

      <LayoutGroup id="schedule-days">
        <div
          aria-label="Day"
          className="-mx-1 mt-3 sm:mt-5 flex gap-1 overflow-x-auto px-1 py-1 [scrollbar-width:none]"
          role="group"
        >
          {days.map((date) => {
            const key = toDateKey(date);
            const active = key === selected;
            const count = counts.get(key) ?? 0;

            return (
              <button
                key={key}
                aria-label={`${date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}, ${count} ${count === 1 ? "booking" : "bookings"}`}
                aria-pressed={active}
                className={`relative flex h-[68px] min-w-[50px] sm:h-[84px] sm:min-w-[58px] flex-1 flex-col items-center justify-center rounded-full transition-colors ${active ? "text-white dark:text-ink" : "hover:bg-paper dark:hover:bg-gray-700"}`}
                type="button"
                onClick={() => onSelect(key)}
              >
                {active && (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-egp-green dark:bg-sand"
                    layoutId="day"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <span className="relative text-xs">
                  {date.toLocaleDateString("en-GB", { weekday: "short" })}
                </span>
                <span className="relative text-xl font-light leading-tight">
                  {date.getDate()}
                </span>
                <span
                  aria-hidden="true"
                  className={`relative mt-1 h-1.5 rounded-full transition-all ${count ? "bg-sage" : "bg-transparent"} ${active && count ? "!bg-white dark:!bg-ink" : ""}`}
                  style={{ width: Math.min(6 + (count - 1) * 5, 26) }}
                />
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <AnimatePresence initial={false} mode="wait">
        <motion.ul
          key={selected}
          animate={{ opacity: 1, y: 0 }}
          className="m-0 mt-3 list-none space-y-1.5 sm:mt-5 sm:space-y-2 p-0"
          exit={{ opacity: 0 }}
          initial={reduced ? false : { opacity: 0, y: 12 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {shown.map((booking) => {
            const practitioner = practitionerOf(booking);

            return (
              <li
                key={booking.id}
                className="flex items-center gap-3 rounded-3xl bg-paper py-2 pl-4 pr-1 sm:rounded-[28px] sm:p-3 sm:pl-5 dark:bg-gray-700/60 sm:gap-5"
              >
                <p className="m-0 text-lg font-light tabular-nums sm:text-xl">
                  {booking.time.slice(0, 5)}
                </p>
                <div className="min-w-0 flex-1">
                  <p className="m-0 truncate font-medium">
                    {booking.customer_name}
                  </p>
                  <p className="m-0 truncate text-sm text-gray-600 dark:text-gray-300">
                    {booking.service}
                  </p>
                  <div className="mt-1 sm:hidden">
                    <StatusPill status={booking.status} />
                  </div>
                </div>
                <span className="hidden items-center gap-2 text-sm xl:flex">
                  <PractitionerAvatar
                    color={practitioner?.color}
                    imageUrl={practitioner?.imageUrl}
                    name={practitioner?.name ?? "Unassigned"}
                    size="sm"
                  />
                  {practitioner?.name ?? "Unassigned"}
                </span>
                <span className="hidden sm:block">
                  <StatusPill status={booking.status} />
                </span>
                <span className="text-right text-sm">
                  <span className="block font-medium tabular-nums">
                    £{booking.amount}
                  </span>
                  <span className="block capitalize text-gray-600 dark:text-gray-300">
                    {booking.payment_status}
                  </span>
                </span>
                <Dropdown>
                  <DropdownTrigger>
                    <Button
                      isIconOnly
                      aria-label={`Actions for ${booking.customer_name}`}
                      className="h-11 w-11 min-w-11"
                      radius="full"
                      variant="light"
                    >
                      <MoreHorizontal className="h-5 w-5" />
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu aria-label="Booking actions">
                    <DropdownItem
                      key="view"
                      startContent={<Eye className="h-4 w-4" />}
                      onPress={() => onView(booking)}
                    >
                      View details
                    </DropdownItem>
                    <DropdownItem
                      key="delete"
                      className="text-danger"
                      color="danger"
                      startContent={<Trash2 className="h-4 w-4" />}
                      onPress={() => onDelete(booking)}
                    >
                      Delete
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </li>
            );
          })}
          {shown.length === 0 && (
            <li className="rounded-[28px] bg-paper px-5 py-6 text-center sm:py-10 text-gray-600 dark:bg-gray-700/60 dark:text-gray-300">
              Nothing scheduled for this day.
            </li>
          )}
        </motion.ul>
      </AnimatePresence>
    </section>
  );
}
