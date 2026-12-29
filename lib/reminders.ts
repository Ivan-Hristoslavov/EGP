import { getClinicNow } from "@/lib/booking-availability";
import { parseServiceSummary } from "@/lib/booking-pricing";
import { EMAIL, getEmailHead } from "@/lib/email-theme";

/** No client email ever leaves outside these hours (London time). */
export const EARLIEST_SEND = "09:00";
export const LATEST_SEND = "20:00";
/** The scheduler calls in once an hour, so every hour is one choice. */
export const SEND_TIMES = Array.from(
  { length: 11 },
  (_, index) => `${String(index + 9).padStart(2, "0")}:00`,
);
export const MAX_DAYS = 730;
export const MAX_ATTEMPTS = 3;

export interface ReminderRule {
  id: string;
  name: string;
  is_active: boolean;
  moment: "before" | "after";
  days: number;
  /** HH:MM, London time. */
  send_time: string;
  /** Treatment names; empty means every treatment. */
  services: string[];
  subject: string;
  message: string;
  /** Invites the client to book again, so they may opt out of it. */
  is_marketing: boolean;
}

export type ReminderRuleInput = Omit<ReminderRule, "id">;

export interface ReminderBooking {
  id: string;
  customer_id: string | null;
  customer_name: string;
  customer_email: string | null;
  service: string;
  date: string;
  time: string;
  status: string;
  created_at: string;
}

export function addDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10);
}

/** The appointment date a rule is about when it runs on `today`. */
export function appointmentDateFor(
  rule: Pick<ReminderRule, "moment" | "days">,
  today: string,
): string {
  return addDays(today, rule.moment === "before" ? rule.days : -rule.days);
}

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
};

export function isWithinSendingHours(minutes: number): boolean {
  return (
    minutes >= toMinutes(EARLIEST_SEND) && minutes <= toMinutes(LATEST_SEND)
  );
}

export function matchesService(
  rule: Pick<ReminderRule, "services">,
  bookingService: string,
): boolean {
  if (rule.services.length === 0) return true;

  return parseServiceSummary(bookingService, rule.services).items.length > 0;
}

/** Whether this booking should get this reminder right now. */
export function isDue(
  rule: ReminderRule,
  booking: ReminderBooking,
  now: Date,
): boolean {
  const clinic = getClinicNow(now);
  const sendAt = toMinutes(rule.send_time);

  if (!rule.is_active || !booking.customer_email) return false;
  if (!isWithinSendingHours(clinic.minutes) || clinic.minutes < sendAt) {
    return false;
  }
  if (booking.date !== appointmentDateFor(rule, clinic.date)) return false;
  if (!matchesService(rule, booking.service)) return false;

  if (rule.moment === "after") return booking.status === "completed";
  if (!["confirmed", "scheduled", "pending"].includes(booking.status)) {
    return false;
  }
  // On the day itself: never after the appointment has started.
  if (rule.days === 0 && clinic.minutes >= toMinutes(booking.time)) {
    return false;
  }
  // Booked after the reminder hour: the booking confirmation just went out.
  const booked = getClinicNow(new Date(booking.created_at));

  return (
    booked.date < clinic.date ||
    (booked.date === clinic.date && booked.minutes < sendAt)
  );
}

export const PLACEHOLDERS = [
  "first_name",
  "treatment",
  "date",
  "time",
  "practitioner",
  "phone",
] as const;

export type ReminderValues = Record<(typeof PLACEHOLDERS)[number], string>;

export function fillPlaceholders(text: string, values: ReminderValues): string {
  return text.replace(/\{(\w+)\}/g, (match, key) =>
    key in values ? values[key as keyof ReminderValues] : match,
  );
}

/** "practitioner" may be unknown; everything else is always there. */
export function unknownPlaceholders(text: string): string[] {
  return Array.from(text.matchAll(/\{(\w+)\}/g), (match) => match[1]).filter(
    (key) => !PLACEHOLDERS.includes(key as (typeof PLACEHOLDERS)[number]),
  );
}

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function renderReminder(
  rule: Pick<ReminderRule, "subject" | "message">,
  values: ReminderValues,
  options: { siteUrl: string; email: string; unsubscribeUrl?: string },
): { subject: string; html: string; text: string } {
  const subject = fillPlaceholders(rule.subject, values).replace(
    /[\r\n]+/g,
    " ",
  );
  const message = fillPlaceholders(rule.message, values);
  const { light } = EMAIL;
  const paragraphs = message
    .split(/\n{2,}/)
    .map(
      (paragraph) =>
        `<p style="margin:0 0 18px">${escapeHtml(paragraph.trim()).replace(/\n/g, "<br>")}</p>`,
    )
    .join("");
  const stop = options.unsubscribeUrl
    ? `<p style="margin:14px 0 0"><a class="email-link" href="${escapeHtml(options.unsubscribeUrl)}" style="color:${light.link}">Stop these emails</a></p>`
    : "";

  return {
    subject,
    text:
      message +
      `\n\nEGP Aesthetics London\n${values.phone}\n${options.email}` +
      (options.unsubscribeUrl
        ? `\n\nStop these emails: ${options.unsubscribeUrl}`
        : ""),
    html: `<!DOCTYPE html>
<html lang="en">
<head>${getEmailHead()}<title>${escapeHtml(subject)}</title></head>
<body class="email-body" style="margin:0;padding:24px 12px;background:${light.bg};color:${light.text};font-family:${EMAIL.font}">
<div class="email-wrap" style="max-width:560px;margin:0 auto;background:${light.wrap};border-radius:32px;overflow:hidden">
<div class="email-header" style="background:${light.green};padding:34px 32px;border-radius:32px 32px 90px 32px">
<img src="${escapeHtml(options.siteUrl)}/images/site/logo-white.png" alt="EGP Aesthetics London" width="172" style="display:block;width:172px;height:auto;border:0">
</div>
<div style="padding:34px 32px 18px;font-size:16px;line-height:1.65">${paragraphs}</div>
<div class="email-footer" style="padding:22px 32px 32px;font-size:13px;line-height:1.6;color:#57534e">
<p style="margin:0">EGP Aesthetics London<br>${escapeHtml(values.phone)}<br>${escapeHtml(options.email)}</p>${stop}
</div>
</div>
</body>
</html>`,
  };
}

/** Checks what the admin form sends. */
export function parseRule(
  body: unknown,
): { rule: ReminderRuleInput } | { error: string } {
  const input = (body ?? {}) as Record<string, unknown>;
  const text = (key: string, max: number) =>
    typeof input[key] === "string"
      ? (input[key] as string).trim().slice(0, max)
      : "";
  const name = text("name", 120);
  const subject = text("subject", 200);
  const message = text("message", 5000);
  const days = Number(input.days);
  const sendTime = text("send_time", 5);

  if (!name) return { error: "Give the reminder a name." };
  if (!subject) return { error: "Write a subject for the email." };
  if (!message) return { error: "Write the message for the email." };
  if (input.moment !== "before" && input.moment !== "after") {
    return { error: "Choose before or after the appointment." };
  }
  if (!Number.isInteger(days) || days < 0 || days > MAX_DAYS) {
    return { error: `Days must be between 0 and ${MAX_DAYS}.` };
  }
  if (input.moment === "after" && days === 0) {
    return { error: "After the appointment needs at least 1 day." };
  }
  if (!SEND_TIMES.includes(sendTime)) {
    return {
      error: `Emails go out between ${EARLIEST_SEND} and ${LATEST_SEND}.`,
    };
  }
  const unknown = unknownPlaceholders(`${subject} ${message}`);

  if (unknown.length > 0) {
    return { error: `Unknown detail in the text: {${unknown[0]}}` };
  }

  return {
    rule: {
      name,
      subject,
      message,
      moment: input.moment,
      days,
      send_time: sendTime,
      services: Array.isArray(input.services)
        ? input.services.filter(
            (item): item is string => typeof item === "string" && !!item.trim(),
          )
        : [],
      is_active: input.is_active === true,
      is_marketing: input.is_marketing === true,
    },
  };
}
