"use client";

import type { UpcomingBookingRow } from "@/components/admin/dashboard/analytics-types";
import type { PractitionerBadge } from "@/lib/calendar-practitioners";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Mail, Phone, Plus } from "lucide-react";

import { PractitionerAvatar } from "@/components/admin/calendar/practitioner-avatar";

function startOf(booking: UpcomingBookingRow) {
  const [year, month, day] = booking.date.split("-").map(Number);
  const [hours, minutes] = booking.time.split(":").map(Number);

  return new Date(year, month - 1, day, hours || 0, minutes || 0).getTime();
}

function untilLabel(ms: number) {
  const minutes = Math.round(ms / 60000);

  if (minutes <= 0) return "Now";
  if (minutes < 60) return `In ${minutes} min`;
  if (minutes < 24 * 60) {
    const rest = minutes % 60;

    return `In ${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ""}`;
  }
  const days = Math.floor(minutes / (24 * 60));

  return `In ${days} ${days === 1 ? "day" : "days"}`;
}

const round =
  "flex h-12 w-12 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20";

/** The first thing the owner sees: the day, and who comes next. */
export function TodayPanel({
  greeting,
  todayCount,
  booking,
  practitioner,
}: {
  greeting: string;
  todayCount: number;
  booking: UpcomingBookingRow | null;
  practitioner: PractitionerBadge | null;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);

    return () => window.clearInterval(id);
  }, []);

  const email = booking?.customer_email || booking?.customers?.email;
  const phone = booking?.customer_phone?.replace(/\s+/g, "");

  return (
    <section className="grid overflow-hidden rounded-4xl rounded-br-[clamp(60px,12vw,190px)] bg-egp-green text-white dark:bg-gray-800 lg:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col justify-between gap-5 p-[clamp(20px,3vw,48px)]">
        <div>
          <p className="m-0 text-brand-100">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
          <h2 className="m-0 mt-1.5 text-[clamp(30px,5vw,72px)] font-light leading-none tracking-[-0.045em]">
            {greeting}
          </h2>
          <p className="m-0 mt-2 text-base text-brand-50 sm:mt-5 sm:text-lg">
            {todayCount === 0
              ? "No appointments today."
              : `${todayCount} ${todayCount === 1 ? "appointment" : "appointments"} today.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            className="flex min-h-[46px] items-center gap-2 rounded-full bg-egp-beige px-4 sm:px-6 font-medium text-ink transition-colors hover:bg-white"
            href="/admin/bookings"
          >
            <Plus aria-hidden="true" className="h-[18px] w-[18px]" />
            New booking
          </Link>
          <Link
            className="flex min-h-[46px] items-center gap-2 rounded-full bg-white/10 px-4 sm:px-6 font-medium transition-colors hover:bg-white/20"
            href="/admin/calendar"
          >
            <CalendarDays aria-hidden="true" className="h-[18px] w-[18px]" />
            Calendar
          </Link>
        </div>
      </div>

      <div className="m-2 flex flex-col justify-between gap-3.5 sm:m-2.5 sm:gap-8 rounded-[clamp(24px,3vw,44px)] rounded-br-[clamp(52px,11vw,180px)] bg-egp-green-darker p-[clamp(16px,2.6vw,40px)] dark:bg-gray-700">
        {booking ? (
          <>
            <div className="flex items-center justify-between gap-4">
              <p className="m-0 text-brand-100">Next appointment</p>
              <p className="m-0 rounded-full bg-egp-beige px-4 py-1 text-sm font-medium text-ink">
                {untilLabel(startOf(booking) - now)}
              </p>
            </div>
            <div>
              <p className="m-0 text-[clamp(22px,2.6vw,38px)] font-light leading-[1.1] tracking-[-0.03em]">
                {booking.customer_name}
              </p>
              <p className="m-0 mt-1 text-base text-brand-50 sm:mt-3 sm:text-lg">
                {booking.service}
              </p>
              <p className="m-0 mt-1 text-brand-100">
                {new Date(startOf(booking)).toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
                , {booking.time.slice(0, 5)}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 pr-[clamp(0px,4vw,60px)]">
              <p className="m-0 flex items-center gap-3">
                <PractitionerAvatar
                  className={practitioner ? "" : "!border-white/60 !text-white"}
                  color={practitioner?.color}
                  imageUrl={practitioner?.imageUrl}
                  name={practitioner?.name ?? "Unassigned"}
                  size="md"
                />
                {practitioner ? practitioner.name : "No practitioner assigned"}
              </p>
              <div className="flex gap-2">
                {phone && (
                  <a
                    aria-label={`Call ${booking.customer_name}`}
                    className={round}
                    href={`tel:${phone}`}
                  >
                    <Phone aria-hidden="true" className="h-5 w-5" />
                  </a>
                )}
                {email && (
                  <a
                    aria-label={`Email ${booking.customer_name}`}
                    className={round}
                    href={`mailto:${email}`}
                  >
                    <Mail aria-hidden="true" className="h-5 w-5" />
                  </a>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="m-auto max-w-xs py-8 text-center">
            <p className="m-0 text-2xl font-light">No upcoming bookings</p>
            <p className="m-0 mt-3 text-brand-100">
              The next appointment will appear here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
