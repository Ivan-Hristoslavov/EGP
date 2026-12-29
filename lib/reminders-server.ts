import "server-only";

import { siteConfig } from "@/config/site";
import { getAdminContactInfo } from "@/lib/admin-profile";
import { getClinicNow } from "@/lib/booking-availability";
import {
  appointmentDateFor,
  isDue,
  isWithinSendingHours,
  MAX_ATTEMPTS,
  renderReminder,
  type ReminderBooking,
  type ReminderRule,
  type ReminderValues,
} from "@/lib/reminders";
import { sendEmail } from "@/lib/smtp-mail";
import { supabaseAdmin } from "@/lib/supabase";
import { unsubscribeUrl } from "@/lib/unsubscribe";

type BookingRow = ReminderBooking & {
  team: { name: string } | null;
  customers: { marketing_emails: boolean | null } | null;
};

const active = ["pending", "scheduled", "confirmed"];

/** Reserves the reminder so that two runs can never send it twice. */
async function claim(rule: ReminderRule, booking: BookingRow) {
  const key = {
    rule_id: rule.id,
    booking_id: booking.id,
    booking_date: booking.date,
  };
  const { data: created } = await supabaseAdmin
    .from("reminder_log")
    .insert({ ...key, status: "sending", attempts: 1 })
    .select("id, attempts")
    .maybeSingle();

  if (created) return created;

  const { data: previous } = await supabaseAdmin
    .from("reminder_log")
    .select("id, attempts")
    .match({ ...key, status: "failed" })
    .lt("attempts", MAX_ATTEMPTS)
    .maybeSingle();

  if (!previous) return null;

  const { data: retried } = await supabaseAdmin
    .from("reminder_log")
    .update({ status: "sending", attempts: previous.attempts + 1 })
    .match({ id: previous.id, status: "failed" })
    .select("id, attempts")
    .maybeSingle();

  return retried;
}

async function hasUpcomingBooking(booking: BookingRow, today: string) {
  const { count } = await supabaseAdmin
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("customer_email", booking.customer_email)
    .gte("date", today)
    .in("status", active);

  return (count ?? 0) > 0;
}

/** Sends everything that is due now. Safe to call as often as you like. */
export async function runReminders(now = new Date()) {
  const result = { sent: 0, failed: 0 };
  const clinic = getClinicNow(now);

  if (!isWithinSendingHours(clinic.minutes)) return result;

  const { data: rules, error } = await supabaseAdmin
    .from("reminder_rules")
    .select("*")
    .eq("is_active", true);

  if (error) throw error;
  if (!rules?.length) return result;

  const contact = await getAdminContactInfo();

  for (const rule of rules as ReminderRule[]) {
    const { data: bookings, error: bookingsError } = await supabaseAdmin
      .from("bookings")
      .select(
        "id, customer_id, customer_name, customer_email, service, date, time, status, created_at, team(name), customers(marketing_emails)",
      )
      .eq("date", appointmentDateFor(rule, clinic.date));

    if (bookingsError) throw bookingsError;

    for (const booking of (bookings ?? []) as unknown as BookingRow[]) {
      if (!isDue(rule, booking, now)) continue;
      if (rule.is_marketing) {
        if (!booking.customer_id || !booking.customers?.marketing_emails) {
          continue;
        }
        if (await hasUpcomingBooking(booking, clinic.date)) continue;
      }

      const entry = await claim(rule, booking);

      if (!entry) continue;

      const email = renderReminder(rule, valuesFor(booking, contact.phone), {
        siteUrl: siteConfig.url,
        email: contact.email,
        unsubscribeUrl: rule.is_marketing
          ? unsubscribeUrl(siteConfig.url, booking.customer_id!)
          : undefined,
      });

      try {
        await sendEmail({ to: booking.customer_email!, ...email });
        result.sent += 1;
        await supabaseAdmin
          .from("reminder_log")
          .update({ status: "sent", sent_at: new Date().toISOString() })
          .eq("id", entry.id);
      } catch (sendError) {
        console.error(`Reminder for booking ${booking.id} failed:`, sendError);
        result.failed += 1;
        await supabaseAdmin
          .from("reminder_log")
          .update({ status: "failed" })
          .eq("id", entry.id);
      }
    }
  }

  return result;
}

function valuesFor(booking: BookingRow, phone: string): ReminderValues {
  return {
    first_name: booking.customer_name.trim().split(/\s+/)[0] || "",
    treatment: booking.service,
    date: new Date(`${booking.date}T12:00:00Z`).toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "Europe/London",
    }),
    time: booking.time.slice(0, 5),
    practitioner: booking.team?.name ?? "our team",
    phone,
  };
}
