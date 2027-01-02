"use client";

import type { DepositConfig, MemberAvailability } from "@/lib/booking-slots";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

import { ServicePicker } from "./ServicePicker";
import { TimePicker } from "./TimePicker";

import { useToast } from "@/components/Toast";
import StripePaymentForm from "@/components/StripePaymentForm";
import { useSiteData } from "@/contexts/SiteDataContext";
import { useServices } from "@/hooks/useServices";
import {
  addMinutes,
  assignMember,
  depositFor,
  formatDay,
  mergeAvailability,
  toDateKey,
} from "@/lib/booking-slots";
import { mapStripePaymentErrorMessage } from "@/lib/map-stripe-payment-error-message";
import {
  RETIRED_SERVICE_SLUGS,
  formatMinutes,
  formatPrice,
  getTreatmentEntry,
  serviceCategory,
  treatmentEntries,
} from "@/lib/treatments";

export interface BookableService {
  id: string;
  slug: string;
  /** Name in the database, which the server checks the price against. */
  name: string;
  /** Name as the clinic writes it on the site. */
  label: string;
  category: string;
  price: number;
  originalPrice: number | null;
  duration: number;
  search: string;
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  image_url?: string;
  service_ids?: string[] | null;
}

const steps = ["treatment", "practitioner", "time", "details", "pay"] as const;

type Step = (typeof steps)[number];

const titles: Record<Step, string> = {
  treatment: "Treatment",
  practitioner: "Practitioner",
  time: "Date and time",
  details: "Your details",
  pay: "Payment",
};

const ANYONE = "anyone";
const WEEKS = 8;
const emptyDetails = { firstName: "", lastName: "", email: "", phone: "" };
const money = (value: number) =>
  `£${value.toLocaleString("en-GB", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

const fields = [
  { key: "firstName", label: "First name", type: "text", auto: "given-name" },
  { key: "lastName", label: "Last name", type: "text", auto: "family-name" },
  { key: "email", label: "Email", type: "email", auto: "email" },
  { key: "phone", label: "Phone", type: "tel", auto: "tel" },
] as const;

function checkDetails(details: typeof emptyDetails) {
  const errors: Partial<typeof emptyDetails> = {};

  if (!details.firstName.trim()) errors.firstName = "Enter your first name";
  if (!details.lastName.trim()) errors.lastName = "Enter your last name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (details.phone.replace(/\D/g, "").length < 7) {
    errors.phone = "Enter a valid phone number";
  }

  return errors;
}

export function BookingFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduced = useReducedMotion();
  // The first render must match the server's, so entrances start after it.
  const [mounted, setMounted] = useState(false);
  const still = reduced || !mounted;

  useEffect(() => setMounted(true), []);
  const { showError } = useToast();
  const { contactInfo } = useSiteData();
  const { services: rows, isLoading, error: servicesError } = useServices();

  const [step, setStep] = useState<Step>("treatment");
  const [chosen, setChosen] = useState<string[]>([]);
  const [member, setMember] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [details, setDetails] = useState(emptyDetails);
  const [errors, setErrors] = useState<Partial<typeof emptyDetails>>({});
  const [depositOnly, setDepositOnly] = useState(false);
  const [paying, setPaying] = useState(false);

  const [team, setTeam] = useState<TeamMember[] | null>(null);
  const [deposit, setDeposit] = useState<DepositConfig | null>(null);
  const [availability, setAvailability] = useState<MemberAvailability[]>([]);
  const [loadingDays, setLoadingDays] = useState(false);
  const [daysError, setDaysError] = useState(false);
  const [weeks, setWeeks] = useState(WEEKS);
  const [reload, setReload] = useState(0);
  const sections = useRef<Partial<Record<Step, HTMLElement | null>>>({});

  const services = useMemo<BookableService[]>(() => {
    const order = new Map(
      treatmentEntries.map((entry, index) => [entry.slug, index]),
    );

    return rows
      .map((row) => {
        const entry = getTreatmentEntry(row.slug);
        const label = entry?.fullName ?? row.name;
        const price = Number(row.discounted_price ?? row.price);

        return {
          id: row.id,
          slug: row.slug,
          name: row.name,
          label,
          category: entry?.category ?? serviceCategory(row.category.slug),
          price,
          originalPrice: price < Number(row.price) ? Number(row.price) : null,
          duration: Number(row.duration),
          listed:
            row.main_tab.slug !== "by-condition" &&
            !RETIRED_SERVICE_SLUGS.includes(row.slug),
          search: [
            label,
            row.name,
            row.category.name,
            ...(entry?.keywords ?? []),
          ]
            .join(" ")
            .toLowerCase(),
        };
      })
      .filter((row) => row.listed || chosen.includes(row.id))
      .sort((a, b) => (order.get(a.slug) ?? 999) - (order.get(b.slug) ?? 999));
  }, [rows, chosen]);

  const basket = chosen.flatMap(
    (id) => services.find((service) => service.id === id) ?? [],
  );
  const total = basket.reduce((sum, item) => sum + item.price, 0);
  const duration = basket.reduce((sum, item) => sum + item.duration, 0);
  const depositAmount = deposit ? depositFor(total, deposit) : 0;
  const payingDeposit = depositOnly && depositAmount > 0;
  const toCharge = payingDeposit ? depositAmount : total;

  // A treatment chosen elsewhere on the site arrives already selected.
  const preselected = useRef(false);

  useEffect(() => {
    if (preselected.current || rows.length === 0) return;
    preselected.current = true;
    const slug = searchParams.get("service");
    const id =
      searchParams.get("pendingServiceId") ??
      sessionStorage.getItem("pendingServiceId");
    const row = rows.find((item) =>
      slug ? item.slug === slug : item.id === id,
    );

    sessionStorage.removeItem("pendingServiceId");
    if (row) {
      setChosen([row.id]);
      setStep("practitioner");
    }
    if (searchParams.size > 0) router.replace("/book", { scroll: false });
  }, [rows, searchParams, router]);

  useEffect(() => {
    fetch("/api/team")
      .then((response) => response.json())
      .then((data) => setTeam(data.team ?? []))
      .catch(() => setTeam([]));
    fetch(`/api/deposit-settings?t=${Date.now()}`, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((raw) => {
        if (!raw) return;
        setDeposit({
          enabled: Boolean(raw.enabled),
          type: raw.type === "fixed" ? "fixed" : "percentage",
          percentage: Number(raw.percentage ?? 50),
          fixedAmount: raw.fixedAmount != null ? Number(raw.fixedAmount) : null,
        });
      })
      .catch(() => undefined);
  }, []);

  /** Only practitioners who perform every chosen treatment. */
  const able = useMemo(
    () =>
      (team ?? []).filter((person) =>
        chosen.every((id) => person.service_ids?.includes(id)),
      ),
    [team, chosen],
  );

  useEffect(() => {
    if (
      team &&
      member &&
      member !== ANYONE &&
      !able.some((p) => p.id === member)
    ) {
      setMember("");
    }
    if (member === ANYONE && able.length < 2) setMember("");
  }, [team, able, member]);

  const ableIds = able.map((person) => person.id).join(",");
  const asked = member === ANYONE ? ableIds : member;

  useEffect(() => {
    if (!asked || duration <= 0) {
      setAvailability([]);

      return;
    }
    const controller = new AbortController();
    const start = new Date();
    const end = new Date(start);

    end.setDate(end.getDate() + weeks * 7);
    setLoadingDays(true);
    setDaysError(false);
    Promise.all(
      asked.split(",").map(async (id): Promise<MemberAvailability> => {
        const query = new URLSearchParams({
          team_member_id: id,
          start_date: toDateKey(start),
          end_date: toDateKey(end),
          service_duration_minutes: String(duration),
        });
        const response = await fetch(
          `/api/bookings/availability/team/range?${query}`,
          { cache: "no-store", signal: controller.signal },
        );

        if (!response.ok) throw new Error("availability");
        const data = await response.json();

        return { memberId: id, days: data.availability ?? {} };
      }),
    )
      .then((result) => {
        setAvailability(result);
        setLoadingDays(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setAvailability([]);
        setDaysError(true);
        setLoadingDays(false);
      });

    return () => controller.abort();
  }, [asked, duration, weeks, reload]);

  const days = useMemo(() => mergeAvailability(availability), [availability]);

  // Keep the chosen moment only while it can still be booked.
  useEffect(() => {
    if (loadingDays || days.length === 0) return;
    const day = days.find((item) => item.date === date);

    if (!day) {
      setDate(days[0].date);
      setTime("");
    } else if (time && !day.slots[time]) {
      setTime("");
    }
  }, [days, date, time, loadingDays]);

  const day = days.find((item) => item.date === date);
  const bookedWith =
    member === ANYONE
      ? day && time
        ? assignMember(day, time)
        : null
      : member || null;
  const practitioner = able.find((person) => person.id === bookedWith);

  const ready: Record<Step, boolean> = {
    treatment: basket.length > 0,
    practitioner: Boolean(member),
    time: Boolean(date && time && day?.slots[time]),
    details: Object.keys(checkDetails(details)).length === 0,
    pay: false,
  };
  // Never sit on a step whose groundwork has been undone.
  const blocked = steps.find((key) => !ready[key]) ?? "pay";
  const open = steps.indexOf(step) > steps.indexOf(blocked) ? blocked : step;

  const go = useCallback(
    (next: Step) => {
      setStep(next);
      window.setTimeout(() => {
        const element = sections.current[next];

        element?.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "start",
        });
        element
          ?.querySelector<HTMLElement>("h2")
          ?.focus({ preventScroll: true });
      }, 60);
    },
    [reduced],
  );

  const toggle = (id: string) =>
    setChosen((ids) =>
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
    );

  const slotTaken = () => {
    showError(
      "Time no longer available",
      "Sorry, this time was just taken. Please choose another.",
    );
    setTime("");
    setReload((count) => count + 1);
    go("time");
  };

  const when =
    date && time
      ? `${formatDay(date, { weekday: "long", day: "numeric", month: "long" })}, ${time}–${addMinutes(time, duration)}`
      : "";
  const who =
    member === ANYONE
      ? practitioner
        ? `${practitioner.name} (first available)`
        : "First available"
      : (practitioner?.name ?? "");
  const summaries: Record<Step, string> = {
    treatment: basket.map((item) => item.label).join(", "),
    practitioner: who,
    time: when,
    details: [details.firstName, details.lastName, details.email]
      .filter(Boolean)
      .join(" "),
    pay: "",
  };

  const nextButton = (next: Step, enabled: boolean, label = "Continue") => (
    <button
      className="egp-btn mt-7 w-full sm:w-auto"
      disabled={!enabled}
      type="button"
      onClick={() => go(next)}
    >
      {label}
    </button>
  );

  const body: Record<Step, React.ReactNode> = {
    treatment: isLoading ? (
      <Waiting label="Loading treatments" />
    ) : servicesError ? (
      <p className="m-0">
        We could not load the treatments. Please refresh the page or call{" "}
        <a href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}>
          {contactInfo.phone}
        </a>
        .
      </p>
    ) : (
      <>
        <ServicePicker chosen={chosen} services={services} onToggle={toggle} />
        {nextButton("practitioner", ready.treatment)}
      </>
    ),
    practitioner:
      team === null ? (
        <Waiting label="Loading practitioners" />
      ) : able.length === 0 ? (
        <p className="m-0 rounded-3xl bg-paper p-6 leading-relaxed">
          These treatments cannot be booked together online. Please choose fewer
          treatments or call{" "}
          <a
            className="underline underline-offset-4"
            href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}
          >
            {contactInfo.phone}
          </a>
          .
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {able.map((person) => (
              <button
                key={person.id}
                aria-pressed={member === person.id}
                className={`group flex flex-col rounded-4xl p-2.5 text-left transition-colors duration-300 ease-egp ${member === person.id ? "bg-egp-green text-white" : "bg-paper hover:bg-egp-beige"}`}
                type="button"
                onClick={() => {
                  setMember(person.id);
                  go("time");
                }}
              >
                <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-mist">
                  {person.image_url && (
                    <Image
                      fill
                      alt=""
                      className="object-cover object-top transition-transform duration-700 ease-egp group-hover:scale-105"
                      sizes="(min-width: 640px) 220px, 45vw"
                      src={person.image_url}
                    />
                  )}
                </span>
                <span className="px-2.5 pb-2 pt-3.5">
                  <span className="block text-base font-medium">
                    {person.name}
                  </span>
                  <span className="block text-sm opacity-75">
                    {person.role}
                  </span>
                </span>
              </button>
            ))}
            {able.length > 1 && (
              <button
                aria-pressed={member === ANYONE}
                className={`col-span-2 flex min-h-[88px] flex-col justify-end rounded-4xl p-6 text-left transition-colors duration-300 ease-egp sm:col-span-1 ${member === ANYONE ? "bg-egp-green text-white" : "bg-egp-beige hover:bg-sand"}`}
                type="button"
                onClick={() => {
                  setMember(ANYONE);
                  go("time");
                }}
              >
                <span className="text-base font-medium">First available</span>
                <span className="text-sm opacity-75">No preference</span>
              </button>
            )}
          </div>
          {member && nextButton("time", true)}
        </>
      ),
    time: loadingDays ? (
      <Waiting label="Loading available times" />
    ) : daysError ? (
      <button
        className="egp-btn-outline"
        type="button"
        onClick={() => setReload((count) => count + 1)}
      >
        Could not load times. Try again
      </button>
    ) : (
      <>
        {days.length > 0 ? (
          <TimePicker
            date={date}
            days={days}
            time={time}
            onDate={(next) => {
              setDate(next);
              setTime("");
            }}
            onTime={setTime}
          />
        ) : (
          <p className="m-0 rounded-3xl bg-paper p-6">
            No free times in the next {weeks} weeks.
          </p>
        )}
        {weeks < WEEKS * 3 && (
          <button
            className="egp-link mr-6 mt-3"
            type="button"
            onClick={() => setWeeks((value) => value + WEEKS)}
          >
            <span>Show later dates</span>
          </button>
        )}
        <div>{nextButton("details", ready.time)}</div>
      </>
    ),
    details: (
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const found = checkDetails(details);

          setErrors(found);
          const first = fields.find((field) => found[field.key]);

          if (first) {
            document.getElementById(`booking-${first.key}`)?.focus();
          } else {
            go("pay");
          }
        }}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.key}>
              <label className="egp-label" htmlFor={`booking-${field.key}`}>
                {field.label}
              </label>
              <input
                aria-describedby={
                  errors[field.key] ? `booking-${field.key}-error` : undefined
                }
                aria-invalid={Boolean(errors[field.key])}
                autoComplete={field.auto}
                className={`egp-field ${errors[field.key] ? "!border-danger" : ""}`}
                id={`booking-${field.key}`}
                type={field.type}
                value={details[field.key]}
                onChange={(event) => {
                  setDetails({ ...details, [field.key]: event.target.value });
                  setErrors({ ...errors, [field.key]: undefined });
                }}
              />
              {errors[field.key] && (
                <p
                  className="m-0 mt-2 text-sm text-danger-600"
                  id={`booking-${field.key}-error`}
                >
                  {errors[field.key]}
                </p>
              )}
            </div>
          ))}
        </div>
        <button className="egp-btn mt-7 w-full sm:w-auto" type="submit">
          Continue
        </button>
      </form>
    ),
    pay: (
      <>
        {depositAmount > 0 && (
          <div
            aria-label="How much to pay now"
            className="mb-6 grid gap-2.5 sm:grid-cols-2"
            role="group"
          >
            {[
              {
                value: false,
                label: `Pay in full, ${money(total)}`,
                note: "Nothing to pay on the day",
              },
              {
                value: true,
                label: `Pay a deposit, ${money(depositAmount)}`,
                note: `${money(total - depositAmount)} due on arrival`,
              },
            ].map((option) => (
              <button
                key={option.label}
                aria-pressed={depositOnly === option.value}
                className={`rounded-3xl px-6 py-5 text-left transition-colors duration-300 ease-egp ${depositOnly === option.value ? "bg-egp-green text-white" : "bg-paper hover:bg-egp-beige"}`}
                disabled={paying}
                type="button"
                onClick={() => setDepositOnly(option.value)}
              >
                <span className="block text-base font-medium">
                  {option.label}
                </span>
                <span className="block pt-1 text-sm opacity-75">
                  {option.note}
                </span>
              </button>
            ))}
          </div>
        )}
        {ready.time && bookedWith && (
          <StripePaymentForm
            // A new amount or time needs a new payment, never the previous one.
            key={[toCharge, date, time, bookedWith, chosen.join()].join("|")}
            amount={total}
            amountToCharge={toCharge}
            customerData={{
              firstName: details.firstName.trim(),
              lastName: details.lastName.trim(),
              email: details.email.trim(),
              phone: details.phone.trim(),
            }}
            depositMetadata={
              payingDeposit
                ? {
                    isDeposit: true,
                    totalAmount: total,
                    depositAmount,
                    remainingAmount:
                      Math.round((total - depositAmount) * 100) / 100,
                  }
                : undefined
            }
            selectedDate={date}
            selectedTime={time}
            serviceDurationMinutes={duration}
            services={basket.map((item) => ({
              name: item.name,
              price: item.price,
              quantity: 1,
              duration: item.duration,
            }))}
            teamMemberId={bookedWith}
            teamMemberName={practitioner?.name}
            teamMemberRole={practitioner?.role}
            onPaymentError={(message) => {
              const { title, message: text } =
                mapStripePaymentErrorMessage(message);

              showError(title, text);
            }}
            onPaymentSuccess={(id) => {
              window.location.href = `/book/success?booking=${id}`;
            }}
            onProcessingChange={setPaying}
            onSlotTaken={slotTaken}
          />
        )}
        {total > 0 && (
          <p className="m-0 mt-5 text-sm leading-relaxed text-muted">
            Cancel or request a refund up to 24 hours before your appointment.
          </p>
        )}
      </>
    ),
  };

  const index = steps.indexOf(open);
  // Once the summary fills the panel, only a strip is left and it cuts the faces.
  const roomForPhoto = basket.length < 3 && !who && !when;

  return (
    <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] gap-3 px-[clamp(8px,2.96vw,30px)] pb-28 pt-1 lg:grid-cols-[minmax(340px,5fr)_minmax(0,8fr)] lg:items-start lg:pb-10">
      <aside
        className={`rounded-4xl bg-egp-beige p-[clamp(19px,2.37vw,38px)] lg:sticky lg:top-[78px] lg:flex lg:max-h-[calc(100vh-92px)] lg:flex-col lg:overflow-y-auto ${roomForPhoto ? "lg:[@media(min-height:700px)]:h-[min(640px,calc(100vh-92px))]" : ""}`}
      >
        <h1 className="m-0 text-balance text-[clamp(26px,2.4vw,32px)] font-light leading-[1.04] tracking-[-0.04em]">
          Book an appointment
        </h1>
        <div aria-hidden="true" className="mt-7 flex gap-1.5">
          {steps.map((key, position) => (
            <span
              key={key}
              className="h-2 flex-1 overflow-hidden rounded-full bg-white/60"
            >
              <span
                className={`block h-full origin-left rounded-full bg-egp-green transition-transform duration-700 ease-egp ${position < index ? "scale-x-100" : position === index ? "scale-x-50" : "scale-x-0"}`}
              />
            </span>
          ))}
        </div>
        <div
          aria-live="polite"
          className="mt-6 hidden flex-col gap-5 empty:hidden lg:flex"
        >
          {basket.length > 0 && (
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {basket.map((item) => (
                <motion.li
                  key={item.id}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 rounded-3xl bg-white/70 py-2 pl-5 pr-2"
                  initial={still ? false : { opacity: 0, y: 12 }}
                >
                  <span className="min-w-0 flex-1 py-1.5 text-base leading-snug">
                    {item.label}
                  </span>
                  <span className="font-medium">{formatPrice(item.price)}</span>
                  <button
                    aria-label={`Remove ${item.label}`}
                    className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white"
                    disabled={paying}
                    type="button"
                    onClick={() => toggle(item.id)}
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </motion.li>
              ))}
            </ul>
          )}
          {(who || when) && (
            <dl className="m-0 flex flex-col gap-4">
              {who && <Fact label="Practitioner" value={who} />}
              {when && <Fact label="Date and time" value={when} />}
              <Fact label="Address" value={contactInfo.address} />
            </dl>
          )}
        </div>
        {basket.length > 0 && (
          <dl className="m-0 mt-5 hidden border-t border-ink/15 pt-4 lg:block">
            <div className="flex items-baseline justify-between gap-4">
              <dt>{formatMinutes(duration)}</dt>
              <dd className="m-0 text-[26px] font-light tracking-[-0.03em]">
                {formatPrice(total)}
              </dd>
            </div>
            {payingDeposit && (
              <div className="flex justify-between gap-4 pt-1">
                <dt>To pay today</dt>
                <dd className="m-0 font-medium">{money(depositAmount)}</dd>
              </div>
            )}
          </dl>
        )}
        {/* Takes whatever height the summary leaves, so the panel is never bare. */}
        {roomForPhoto && (
          <div className="relative mt-6 hidden min-h-0 flex-1 overflow-hidden rounded-3xl lg:[@media(min-height:700px)]:block">
            <Image
              fill
              alt=""
              className="object-cover object-[50%_20%]"
              quality={90}
              sizes="440px"
              src="/images/site/duo.jpg"
            />
          </div>
        )}
      </aside>

      <div className="flex flex-col gap-2.5">
        {steps.map((key, position) => {
          const isOpen = key === open;
          const reachable = position <= steps.indexOf(blocked);
          const done = ready[key] && !isOpen;

          return (
            <section
              key={key}
              ref={(element) => {
                sections.current[key] = element;
              }}
              className={`scroll-mt-24 rounded-4xl transition-colors duration-500 ease-egp ${isOpen ? "bg-white ring-1 ring-line" : "bg-paper"}`}
            >
              <div className="flex items-center gap-4 px-[clamp(16px,2.22vw,33px)] py-[clamp(18px,1.63vw,24px)]">
                <div className="min-w-0 flex-1">
                  <h2
                    className={`m-0 outline-none transition-[font-size] duration-500 ease-egp ${isOpen ? "text-[clamp(20px,1.8vw,24px)] font-light tracking-[-0.03em]" : "text-base font-medium"} ${reachable ? "" : "text-soft"}`}
                    tabIndex={-1}
                  >
                    {key === "pay" && basket.length > 0 && total === 0
                      ? "Confirm"
                      : titles[key]}
                  </h2>
                  {done && summaries[key] && (
                    <p className="m-0 mt-1 text-muted">{summaries[key]}</p>
                  )}
                </div>
                {!isOpen && reachable && (
                  <button
                    aria-label={`${done ? "Change" : "Open"} ${titles[key].toLowerCase()}`}
                    className="egp-chip"
                    disabled={paying}
                    type="button"
                    onClick={() => go(key)}
                  >
                    {done ? "Change" : "Open"}
                  </button>
                )}
              </div>
              {isOpen && (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  className="px-[clamp(16px,2.22vw,33px)] pb-[clamp(19px,2.22vw,33px)]"
                  initial={still ? false : { opacity: 0, y: 16 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  {body[key]}
                </motion.div>
              )}
            </section>
          );
        })}
      </div>

      {basket.length > 0 && (
        <div className="fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom,0px))] z-40 flex items-center justify-between gap-4 rounded-full bg-egp-green px-6 py-3.5 text-white shadow-xl lg:hidden">
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-medium">
              {basket.length === 1
                ? basket[0].label
                : `${basket.length} treatments`}
            </span>
            <span className="block truncate text-[13px] text-white/80">
              {date && time
                ? `${formatDay(date, { weekday: "short", day: "numeric", month: "short" })}, ${time}`
                : formatMinutes(duration)}
            </span>
          </span>
          <span className="text-xl font-medium">{formatPrice(total)}</span>
        </div>
      )}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="m-0 mt-0.5 text-base">{value}</dd>
    </div>
  );
}

function Waiting({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-2.5" role="status">
      <span className="sr-only">{label}</span>
      {[0, 1, 2].map((item) => (
        <span
          key={item}
          className="h-[72px] animate-pulse rounded-3xl bg-paper"
        />
      ))}
    </div>
  );
}
