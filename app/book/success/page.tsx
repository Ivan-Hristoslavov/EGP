"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarPlus, Check, Printer } from "lucide-react";

import { useSiteData } from "@/contexts/SiteDataContext";
import { addMinutes, formatDay } from "@/lib/booking-slots";
import { siteConfig } from "@/config/site";

interface Booking {
  id: string;
  booking_number: string | null;
  service: string;
  date: string;
  time: string;
  amount: number | null;
  total_amount: number | null;
  amount_paid: number | null;
  remaining_amount: number | null;
  service_duration_minutes: number | null;
  has_conflict: boolean;
  team: { name: string; role: string } | null;
}

type State =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "unpaid" }
  | { status: "ready"; booking: Booking };

const money = (value: number) => `£${value.toFixed(2)}`;

/**
 * Banks that need an extra approval step send the client back here with a
 * payment instead of a booking, so the booking is completed first.
 */
async function bookingIdFrom(params: URLSearchParams): Promise<string | null> {
  const paymentIntentId = params.get("payment_intent");

  if (params.get("booking") || !paymentIntentId) return params.get("booking");
  const response = await fetch("/api/stripe/confirm-payment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paymentIntentId }),
  });
  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.success) throw new Error("unpaid");

  return data.bookingId;
}

function calendarFile(booking: Booking, address: string) {
  const stamp = (time: string) =>
    `${booking.date.replace(/-/g, "")}T${time.replace(":", "")}00`;
  const time = booking.time.slice(0, 5);
  const text = (value: string) => value.replace(/([,;\\])/g, "\\$1");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EGP Aesthetics London//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${booking.id}`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    `DTSTART;TZID=Europe/London:${stamp(time)}`,
    `DTEND;TZID=Europe/London:${stamp(addMinutes(time, booking.service_duration_minutes || 60))}`,
    `SUMMARY:${text(`${siteConfig.name}: ${booking.service}`)}`,
    `LOCATION:${text(address)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function BookingSuccess() {
  const searchParams = useSearchParams();
  const { contactInfo } = useSiteData();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const id = await bookingIdFrom(
          new URLSearchParams(searchParams.toString()),
        );
        const response = id ? await fetch(`/api/bookings/${id}`) : null;
        const data = response?.ok ? await response.json() : null;

        if (!active) return;
        setState(
          data?.booking
            ? { status: "ready", booking: data.booking }
            : { status: "missing" },
        );
      } catch {
        if (active) setState({ status: "unpaid" });
      }
    })();

    return () => {
      active = false;
    };
  }, [searchParams]);

  if (state.status === "loading") {
    return (
      <div className="mx-auto h-[60vh] max-w-[1440px] px-[clamp(8px,1.1vw,18px)] py-1">
        <div
          className="h-full animate-pulse rounded-4xl bg-egp-beige-lighter"
          role="status"
        >
          <span className="sr-only">Loading your booking</span>
        </div>
      </div>
    );
  }

  if (state.status !== "ready") {
    const unpaid = state.status === "unpaid";

    return (
      <section className="egp-panel my-1 bg-egp-beige px-[clamp(19px,3.2vw,51px)] py-[clamp(38px,5.76vw,83px)]">
        <h1 className="egp-h1 m-0 max-w-[14em]">
          {unpaid ? "We could not confirm your payment" : "Booking not found"}
        </h1>
        <p className="egp-lead m-0 mt-6 max-w-[38em]">
          {unpaid
            ? "If money has left your account, please contact us before booking again."
            : "Please check the link in your confirmation email or contact us."}
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link className="egp-btn" href="/book">
            Book an appointment
          </Link>
          <a
            className="egp-btn-outline"
            href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}
          >
            {contactInfo.phone}
          </a>
        </div>
      </section>
    );
  }

  const { booking } = state;
  const total = Number(booking.total_amount ?? booking.amount ?? 0);
  const paid = Number(booking.amount_paid ?? booking.amount ?? 0);
  const left = Number(booking.remaining_amount ?? 0);
  const rows = [
    ["Treatment", booking.service],
    ["Practitioner", booking.team?.name],
    ["Address", contactInfo.address],
    ["Booking number", booking.booking_number],
    ["Total", total > 0 ? money(total) : "Free"],
    ["Paid", total > 0 ? money(paid) : null],
    ["Due on arrival", left > 0 ? money(left) : null],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <div className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-3 px-[clamp(8px,1.1vw,18px)] pb-[clamp(27px,3.84vw,58px)] pt-1 lg:grid-cols-2">
      <section className="flex flex-col justify-between gap-12 rounded-4xl bg-egp-green p-[clamp(21px,2.56vw,41px)] text-white print:bg-white print:p-0 print:text-ink">
        <div>
          <span className="egp-rise mb-8 flex h-16 w-16 items-center justify-center rounded-full bg-white text-egp-green print:hidden">
            <Check aria-hidden="true" className="h-7 w-7" strokeWidth={1.5} />
          </span>
          <h1 className="egp-h1 m-0">
            {booking.has_conflict ? "Payment received" : "Booking confirmed"}
          </h1>
          <p className="egp-lead m-0 mt-6 max-w-[30em]">
            {booking.has_conflict
              ? "We received your payment, but this time slot needs to be adjusted. We will contact you shortly to agree a new time."
              : "You will receive a confirmation email shortly."}
          </p>
        </div>
        <p className="m-0 text-[clamp(20px,1.8vw,24px)] font-light leading-tight tracking-[-0.03em]">
          {formatDay(booking.date, {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
          <br />
          {booking.time.slice(0, 5)}
        </p>
      </section>

      <section className="rounded-4xl bg-egp-beige p-[clamp(21px,2.56vw,41px)] print:bg-white print:p-0">
        <dl className="m-0 flex flex-col gap-5">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="m-0 mt-1 text-xl font-light leading-snug">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 md:mt-7 flex flex-wrap gap-2.5 print:hidden">
          {!booking.has_conflict && (
            <a
              className="egp-btn"
              download="egp-appointment.ics"
              href={`data:text/calendar;charset=utf-8,${encodeURIComponent(calendarFile(booking, contactInfo.address))}`}
            >
              <CalendarPlus
                aria-hidden="true"
                className="h-5 w-5"
                strokeWidth={1.5}
              />
              Add to calendar
            </a>
          )}
          <button
            className="egp-btn-outline"
            type="button"
            onClick={() => window.print()}
          >
            <Printer aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
            Print
          </button>
        </div>
        <p className="m-0 mt-8 leading-relaxed print:hidden">
          Need to change something? Call{" "}
          <a
            className="underline underline-offset-4"
            href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}
          >
            {contactInfo.phone}
          </a>{" "}
          or email{" "}
          <a
            className="underline underline-offset-4"
            href={`mailto:${contactInfo.email}`}
          >
            {contactInfo.email}
          </a>
          .
        </p>
      </section>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense>
      <BookingSuccess />
    </Suspense>
  );
}
