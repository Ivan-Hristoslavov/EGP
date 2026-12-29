"use client";

import { useMemo, useRef, useState } from "react";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import { Check, Search, Send } from "lucide-react";

import { useToast } from "@/components/Toast";
import { SAMPLE_VALUES } from "@/lib/reminder-samples";
import {
  fillPlaceholders,
  MAX_DAYS,
  PLACEHOLDERS,
  SEND_TIMES,
  type ReminderRuleInput,
} from "@/lib/reminders";

type Rule = ReminderRuleInput & { id?: string };

const field =
  "w-full rounded-3xl border border-gray-300 bg-white px-5 text-base text-ink outline-none transition-shadow focus:border-egp-green focus:ring-2 focus:ring-egp-green/25 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-sand dark:focus:ring-sand/25";
const labelText = "mb-2 block font-medium";
const detailNames: Record<(typeof PLACEHOLDERS)[number], string> = {
  first_name: "First name",
  treatment: "Treatment",
  date: "Date",
  time: "Time",
  practitioner: "Practitioner",
  phone: "Phone",
};

export function ReminderEditor({
  initial,
  services,
  onClose,
  onSave,
}: {
  initial: Rule;
  services: string[];
  onClose: () => void;
  onSave: (rule: Rule) => Promise<void>;
}) {
  const { showError, showSuccess } = useToast();
  const message = useRef<HTMLTextAreaElement>(null);
  const [rule, setRule] = useState(initial);
  const [forAll, setForAll] = useState(initial.services.length === 0);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState<"save" | "test" | null>(null);
  const change = (part: Partial<Rule>) =>
    setRule((current) => ({ ...current, ...part }));
  const found = useMemo(
    () =>
      services
        .concat(rule.services.filter((name) => !services.includes(name)))
        .filter((name) =>
          name.toLowerCase().includes(search.trim().toLowerCase()),
        ),
    [rule.services, services, search],
  );
  const complete = { ...rule, services: forAll ? [] : rule.services };
  const sample = { ...SAMPLE_VALUES, phone: "020 0000 0000" };
  const missingTreatment = !forAll && rule.services.length === 0;

  const insert = (key: string) => {
    const area = message.current;
    const at = area?.selectionStart ?? rule.message.length;
    const end = area?.selectionEnd ?? at;
    const text = `{${key}}`;

    change({
      message: rule.message.slice(0, at) + text + rule.message.slice(end),
    });
    requestAnimationFrame(() => {
      area?.focus();
      area?.setSelectionRange(at + text.length, at + text.length);
    });
  };

  const sendTest = async () => {
    setBusy("test");
    try {
      const response = await fetch("/api/admin/reminders/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...complete, name: complete.name || "Test" }),
      });
      const body = await response.json();

      if (response.ok) showSuccess("Test sent", `Check ${body.to}.`);
      else showError("Not sent", body.error);
    } catch {
      showError("Not sent", "Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <Modal
      isOpen
      classNames={{
        base: "!rounded-[32px] bg-paper dark:bg-gray-900",
        closeButton: "right-4 top-4 h-11 w-11 flex items-center justify-center",
      }}
      isDismissable={false}
      scrollBehavior="inside"
      size="5xl"
      onClose={onClose}
    >
      <ModalContent
        as="form"
        onSubmit={async (event: React.FormEvent) => {
          event.preventDefault();
          if (missingTreatment) {
            showError("No treatment chosen", "Choose at least one treatment.");

            return;
          }
          setBusy("save");
          try {
            await onSave(complete);
          } catch {
            showError("Not saved", "Please try again.");
          } finally {
            setBusy(null);
          }
        }}
      >
        <ModalHeader className="px-5 pt-6 text-3xl font-light tracking-[-0.03em] sm:px-8">
          {rule.id ? "Edit reminder" : "New reminder"}
        </ModalHeader>
        <ModalBody className="gap-8 px-5 pb-6 sm:px-8 lg:grid lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-6">
            <label className="block">
              <span className={labelText}>Name, only you see it</span>
              <input
                required
                className={`${field} h-14`}
                maxLength={120}
                value={rule.name}
                onChange={(event) => change({ name: event.target.value })}
              />
            </label>

            <fieldset className="m-0 border-0 p-0">
              <legend className={labelText}>When</legend>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  aria-label="Number of days"
                  className={`${field} h-14 !w-24`}
                  max={MAX_DAYS}
                  min={rule.moment === "after" ? 1 : 0}
                  required
                  type="number"
                  value={Number.isNaN(rule.days) ? "" : rule.days}
                  onChange={(event) =>
                    change({ days: event.target.valueAsNumber })
                  }
                />
                <span>{rule.days === 1 ? "day" : "days"}</span>
                <div className="flex rounded-full bg-white p-1 dark:bg-gray-800">
                  {(["before", "after"] as const).map((moment) => (
                    <button
                      key={moment}
                      aria-pressed={rule.moment === moment}
                      className={`min-h-[48px] rounded-full px-5 transition-colors ${rule.moment === moment ? "bg-egp-green text-white dark:bg-sand dark:text-ink" : ""}`}
                      type="button"
                      onClick={() => change({ moment })}
                    >
                      {moment === "before" ? "Before" : "After"}
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-3">
                  at
                  <select
                    className={`${field} h-14 !w-32`}
                    value={rule.send_time}
                    onChange={(event) =>
                      change({ send_time: event.target.value })
                    }
                  >
                    {SEND_TIMES.map((time) => (
                      <option key={time}>{time}</option>
                    ))}
                  </select>
                </label>
              </div>
              <p className="m-0 mt-2.5 text-sm text-gray-700 dark:text-gray-300">
                {rule.moment === "before"
                  ? "0 days means on the day of the appointment."
                  : "Only for appointments you have marked as completed."}
              </p>
            </fieldset>

            <fieldset className="m-0 border-0 p-0">
              <legend className={labelText}>Treatments</legend>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "All treatments", value: true },
                  { label: "Chosen treatments", value: false },
                ].map((option) => (
                  <button
                    key={option.label}
                    aria-pressed={forAll === option.value}
                    className={`min-h-[48px] rounded-full px-5 transition-colors ${forAll === option.value ? "bg-egp-green text-white dark:bg-sand dark:text-ink" : "bg-white dark:bg-gray-800"}`}
                    type="button"
                    onClick={() => setForAll(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              {!forAll && (
                <div className="mt-3 overflow-hidden rounded-3xl bg-white dark:bg-gray-800">
                  <label className="flex items-center gap-3 px-5">
                    <Search aria-hidden="true" className="h-5 w-5 shrink-0" />
                    <span className="sr-only">Find a treatment</span>
                    <input
                      className="h-14 w-full border-0 bg-transparent outline-none placeholder:text-gray-500 dark:placeholder:text-gray-400"
                      placeholder="Find a treatment"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                    />
                    <span className="shrink-0 text-sm">
                      {rule.services.length} chosen
                    </span>
                  </label>
                  <ul className="m-0 max-h-56 list-none overflow-y-auto border-t border-gray-100 p-2 dark:border-gray-700">
                    {found.map((name) => {
                      const chosen = rule.services.includes(name);

                      return (
                        <li key={name}>
                          <button
                            aria-pressed={chosen}
                            className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-2xl px-4 text-left ${chosen ? "bg-egp-beige dark:bg-gray-700" : "hover:bg-paper dark:hover:bg-gray-700"}`}
                            type="button"
                            onClick={() =>
                              change({
                                services: chosen
                                  ? rule.services.filter(
                                      (item) => item !== name,
                                    )
                                  : [...rule.services, name],
                              })
                            }
                          >
                            {name}
                            {chosen && (
                              <Check
                                aria-hidden="true"
                                className="h-5 w-5 shrink-0"
                              />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </fieldset>

            <label className="block">
              <span className={labelText}>Subject</span>
              <input
                required
                className={`${field} h-14`}
                maxLength={200}
                value={rule.subject}
                onChange={(event) => change({ subject: event.target.value })}
              />
            </label>

            <div>
              <label className={labelText} htmlFor="reminder-message">
                Message
              </label>
              <textarea
                ref={message}
                required
                className={`${field} min-h-[190px] py-4 leading-relaxed`}
                id="reminder-message"
                maxLength={5000}
                value={rule.message}
                onChange={(event) => change({ message: event.target.value })}
              />
              <p className="m-0 mt-3 text-sm">Add a detail to the message</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {PLACEHOLDERS.map((key) => (
                  <button
                    key={key}
                    className="min-h-[44px] rounded-full bg-white px-4 text-sm transition-colors hover:bg-egp-beige dark:bg-gray-800 dark:hover:bg-gray-700"
                    type="button"
                    onClick={() => insert(key)}
                  >
                    {detailNames[key]}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-4 rounded-3xl bg-white p-5 dark:bg-gray-800">
              <input
                checked={rule.is_marketing}
                className="mt-1 h-5 w-5 shrink-0 accent-[#464C45]"
                type="checkbox"
                onChange={(event) =>
                  change({ is_marketing: event.target.checked })
                }
              />
              <span>
                <span className="block font-medium">
                  It invites the client to book again
                </span>
                <span className="mt-1 block text-sm text-gray-700 dark:text-gray-300">
                  This counts as marketing. It gets a link to stop these emails,
                  and skips clients who stopped them or already have a booking.
                </span>
              </span>
            </label>
          </div>

          <div className="lg:sticky lg:top-0 lg:self-start">
            <p className={labelText}>How the client sees it</p>
            <div className="overflow-hidden rounded-[28px] bg-white text-ink shadow-sm">
              <div className="rounded-br-[70px] bg-egp-green px-6 py-6 text-white">
                <p className="m-0 text-lg font-medium leading-snug">
                  {fillPlaceholders(rule.subject, sample)}
                </p>
              </div>
              <p className="m-0 whitespace-pre-line px-6 py-6 leading-relaxed">
                {fillPlaceholders(rule.message, sample)}
              </p>
              {rule.is_marketing && (
                <p className="m-0 px-6 pb-6 text-sm underline">
                  Stop these emails
                </p>
              )}
            </div>
          </div>
        </ModalBody>
        <ModalFooter className="flex-wrap px-5 pb-6 sm:px-8">
          <button
            className="mr-auto flex min-h-[48px] items-center gap-2 rounded-full px-5 transition-colors hover:bg-white disabled:opacity-60 dark:hover:bg-gray-800"
            disabled={busy !== null}
            type="button"
            onClick={sendTest}
          >
            <Send aria-hidden="true" className="h-[18px] w-[18px]" />
            {busy === "test" ? "Sending..." : "Send a test to the clinic"}
          </button>
          <button
            className="min-h-[48px] rounded-full px-5 transition-colors hover:bg-white dark:hover:bg-gray-800"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="min-h-[48px] rounded-full bg-ink px-8 font-medium text-white transition-colors hover:bg-egp-green disabled:opacity-60 dark:bg-sand dark:text-ink"
            disabled={busy !== null}
            type="submit"
          >
            {busy === "save" ? "Saving..." : "Save"}
          </button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
