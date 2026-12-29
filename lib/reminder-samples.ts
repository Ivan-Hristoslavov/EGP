import type { ReminderRuleInput, ReminderValues } from "@/lib/reminders";

/** Example client for previews and test emails. */
export const SAMPLE_VALUES: ReminderValues = {
  first_name: "Anna",
  treatment: "Profhilo",
  date: "Friday 15 January",
  time: "11:00",
  practitioner: "Galina",
  phone: "",
};

/** Starting points in the editor. Nothing is sent until one is saved and on. */
export const REMINDER_TEMPLATES: ReminderRuleInput[] = [
  {
    name: "Day before",
    is_active: false,
    moment: "before",
    days: 1,
    send_time: "10:00",
    services: [],
    subject: "Your appointment tomorrow at {time}",
    message:
      "Hello {first_name},\n\nThis is a reminder of your appointment for {treatment} on {date} at {time} with {practitioner}.\n\nIf you need to change it, please call us on {phone}.",
    is_marketing: false,
  },
  {
    name: "Check in after treatment",
    is_active: false,
    moment: "after",
    days: 2,
    send_time: "11:00",
    services: [],
    subject: "How are you after your treatment?",
    message:
      "Hello {first_name},\n\nWe hope you are well after your {treatment} on {date}.\n\nIf you have any questions, please call us on {phone}.",
    is_marketing: false,
  },
  {
    name: "Time for the next visit",
    is_active: false,
    moment: "after",
    days: 84,
    send_time: "11:00",
    services: [],
    subject: "Time for your next {treatment}?",
    message:
      "Hello {first_name},\n\nYour last {treatment} was on {date}. If you would like to book your next visit, you can do it on our website or by calling {phone}.",
    is_marketing: true,
  },
];
