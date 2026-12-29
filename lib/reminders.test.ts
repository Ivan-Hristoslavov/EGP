import { describe, expect, it } from "vitest";

import {
  appointmentDateFor,
  isDue,
  matchesService,
  parseRule,
  renderReminder,
  type ReminderBooking,
  type ReminderRule,
} from "./reminders";

const rule: ReminderRule = {
  id: "r1",
  name: "Day before",
  is_active: true,
  moment: "before",
  days: 1,
  send_time: "10:00",
  services: [],
  subject: "Your {treatment}",
  message: "Hello {first_name},\n\nsee you on {date} at {time}.",
  is_marketing: false,
};
const booking: ReminderBooking = {
  id: "b1",
  customer_id: "c1",
  customer_name: "Anna Smith",
  customer_email: "anna@example.com",
  service: "Baby Botox, Cheek filler (x2)",
  date: "2027-01-15",
  time: "11:00:00",
  status: "confirmed",
  created_at: "2027-01-01T12:00:00Z",
};
const values = {
  first_name: "Anna",
  treatment: "Baby Botox",
  date: "Friday 15 January",
  time: "11:00",
  practitioner: "",
  phone: "020 0000 0000",
};

describe("isDue", () => {
  it("sends on the chosen day, from the chosen hour", () => {
    expect(isDue(rule, booking, new Date("2027-01-14T09:59:00Z"))).toBe(false);
    expect(isDue(rule, booking, new Date("2027-01-14T10:00:00Z"))).toBe(true);
    expect(isDue(rule, booking, new Date("2027-01-13T10:00:00Z"))).toBe(false);
  });

  it("never sends at night, whatever the rule says", () => {
    const night = { ...rule, send_time: "02:00" };

    for (const hour of ["02", "03", "06", "08", "21", "23"]) {
      expect(isDue(night, booking, new Date(`2027-01-14T${hour}:00:00Z`))).toBe(
        false,
      );
    }
  });

  it("follows the London clock in summer", () => {
    const summer = { ...booking, date: "2027-07-15" };

    // 09:00 UTC is 10:00 in London; 20:00 UTC is already 21:00.
    expect(isDue(rule, summer, new Date("2027-07-14T09:00:00Z"))).toBe(true);
    expect(isDue(rule, summer, new Date("2027-07-14T08:00:00Z"))).toBe(false);
    expect(isDue(rule, summer, new Date("2027-07-14T20:00:00Z"))).toBe(false);
  });

  it("skips cancelled bookings, missing emails and switched-off rules", () => {
    const now = new Date("2027-01-14T12:00:00Z");

    expect(isDue(rule, { ...booking, status: "cancelled" }, now)).toBe(false);
    expect(isDue(rule, { ...booking, customer_email: null }, now)).toBe(false);
    expect(isDue({ ...rule, is_active: false }, booking, now)).toBe(false);
  });

  it("does not remind somebody who has only just booked", () => {
    const late = { ...booking, created_at: "2027-01-14T11:30:00Z" };

    expect(isDue(rule, late, new Date("2027-01-14T12:00:00Z"))).toBe(false);
  });

  it("does not remind on the day once the appointment has started", () => {
    const sameDay = { ...rule, days: 0, send_time: "09:00" };

    expect(isDue(sameDay, booking, new Date("2027-01-15T09:00:00Z"))).toBe(
      true,
    );
    expect(isDue(sameDay, booking, new Date("2027-01-15T11:00:00Z"))).toBe(
      false,
    );
  });

  it("only follows up on completed treatments", () => {
    const after: ReminderRule = { ...rule, moment: "after", days: 14 };
    const now = new Date("2027-01-29T10:00:00Z");

    expect(isDue(after, booking, now)).toBe(false);
    expect(isDue(after, { ...booking, status: "completed" }, now)).toBe(true);
  });
});

describe("appointmentDateFor", () => {
  it("crosses months and clock changes", () => {
    expect(
      appointmentDateFor({ moment: "before", days: 1 }, "2027-03-27"),
    ).toBe("2027-03-28");
    expect(
      appointmentDateFor({ moment: "after", days: 90 }, "2027-03-31"),
    ).toBe("2026-12-31");
  });
});

describe("matchesService", () => {
  it("matches any treatment of the booking by its whole name", () => {
    expect(
      matchesService({ services: ["Cheek filler"] }, booking.service),
    ).toBe(true);
    expect(matchesService({ services: ["Botox"] }, booking.service)).toBe(
      false,
    );
    expect(matchesService({ services: [] }, booking.service)).toBe(true);
  });
});

describe("renderReminder", () => {
  it("fills in the details and escapes them", () => {
    const { subject, html, text } = renderReminder(
      rule,
      { ...values, first_name: "<b>Anna</b>" },
      { siteUrl: "https://example.com", email: "info@example.com" },
    );

    expect(subject).toBe("Your Baby Botox");
    expect(html).toContain("&lt;b&gt;Anna&lt;/b&gt;");
    expect(text).toContain("see you on Friday 15 January at 11:00.");
    expect(html).not.toContain("Stop these emails");
  });

  it("offers a way out when asked to", () => {
    const { html, text } = renderReminder(rule, values, {
      siteUrl: "https://example.com",
      email: "info@example.com",
      unsubscribeUrl: "https://example.com/unsubscribe?c=1&t=2",
    });

    expect(html).toContain("Stop these emails");
    expect(text).toContain("https://example.com/unsubscribe?c=1&t=2");
  });
});

describe("parseRule", () => {
  it("accepts a complete rule", () => {
    expect(parseRule(rule)).toHaveProperty("rule.send_time", "10:00");
  });

  it.each([
    ["night hours", { send_time: "02:00" }],
    ["half days", { days: 1.5 }],
    ["the same day after", { moment: "after", days: 0 }],
    ["unknown details", { message: "Hello {surname}" }],
    ["an empty subject", { subject: " " }],
  ])("refuses %s", (_, change) => {
    expect(parseRule({ ...rule, ...change })).toHaveProperty("error");
  });
});
