"use client";

import { AlertTriangle, CalendarOff, ChevronRight } from "lucide-react";

import { PractitionerAvatar } from "@/components/admin/calendar/practitioner-avatar";
import {
  colorForMember,
  summarizeTeamDay,
  type CalendarMember,
} from "@/lib/calendar-practitioners";

export interface DashboardTeamTodayProps {
  members: CalendarMember[];
  bookings: Array<{
    team_member_id?: string | null;
    time: string;
    status?: string | null;
  }>;
  /** YYYY-MM-DD */
  date: string;
  /** Minutes since midnight when `date` is today, otherwise null. */
  nowMinutes: number | null;
  /** Heading, e.g. "Today" or "Thursday 15 October". */
  dayLabel: string;
  onOpenCalendar: () => void;
}

export function DashboardTeamToday({
  members,
  bookings,
  date,
  nowMinutes,
  dayLabel,
  onOpenCalendar,
}: DashboardTeamTodayProps) {
  const { rows, unassigned } = summarizeTeamDay(
    members,
    bookings,
    date,
    nowMinutes,
  );

  return (
    <section className="flex h-full flex-col rounded-4xl bg-egp-beige-lighter p-[clamp(14px,2vw,32px)] dark:bg-gray-800">
      <h2 className="m-0 text-[clamp(22px,2vw,28px)] font-light tracking-[-0.025em]">
        Team
      </h2>
      <p className="m-0 mt-1 text-sm text-gray-600 dark:text-gray-300">
        {dayLabel}
      </p>
      <div className="mt-3 flex flex-col sm:mt-5 gap-2">
        {rows.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-default-500">
            No active team members yet. Add them on the Team page.
          </p>
        ) : (
          rows.map(({ member, count, nextTime, isOff }) => (
            <button
              key={member.id}
              className="flex min-h-[60px] sm:min-h-[72px] w-full items-center gap-3.5 rounded-full bg-white px-4 py-2 text-left transition-colors hover:bg-egp-beige dark:bg-gray-700/60 dark:hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              type="button"
              onClick={onOpenCalendar}
            >
              <PractitionerAvatar
                color={colorForMember(members, member.id)}
                imageUrl={member.image_url}
                name={member.name}
                size="md"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-foreground">
                  {member.name}
                </span>
                <span className="block truncate text-sm text-gray-600 dark:text-gray-300">
                  {isOff ? (
                    <span className="inline-flex items-center gap-1 font-medium text-warning-700 dark:text-warning-700">
                      <CalendarOff aria-hidden className="h-3 w-3" />
                      Day off
                    </span>
                  ) : count === 0 ? (
                    "Free all day"
                  ) : nextTime ? (
                    `Next at ${nextTime}`
                  ) : (
                    "All done for today"
                  )}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 text-right">
                <span className="text-2xl font-light tabular-nums text-foreground">
                  {count}
                </span>
                <span className="sr-only">
                  {count === 1 ? "booking" : "bookings"}
                </span>
                <ChevronRight
                  aria-hidden
                  className="h-4 w-4 text-default-400"
                />
              </span>
            </button>
          ))
        )}

        {unassigned > 0 ? (
          <button
            className="flex min-h-[44px] items-center gap-2 rounded-3xl bg-warning-100 px-5 py-3 text-left text-sm font-medium text-warning-800 hover:bg-warning-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-warning-500/50 dark:bg-warning-500/10 dark:text-warning-800"
            type="button"
            onClick={onOpenCalendar}
          >
            <AlertTriangle aria-hidden className="h-4 w-4 shrink-0" />
            {unassigned} {unassigned === 1 ? "booking has" : "bookings have"} no
            practitioner. Assign {unassigned === 1 ? "it" : "them"} in the
            calendar.
          </button>
        ) : null}
      </div>
    </section>
  );
}
