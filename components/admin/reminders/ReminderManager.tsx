"use client";

import { useCallback, useEffect, useState } from "react";
import { Switch } from "@heroui/react";
import { MoonStar, Pencil, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { ReminderEditor } from "@/components/admin/reminders/ReminderEditor";
import { ConfirmationModal } from "@/components/ConfirmationModal";
import { useToast } from "@/components/Toast";
import { useConfirmation } from "@/hooks/useConfirmation";
import { REMINDER_TEMPLATES } from "@/lib/reminder-samples";
import {
  EARLIEST_SEND,
  LATEST_SEND,
  type ReminderRule,
  type ReminderRuleInput,
} from "@/lib/reminders";

interface LogEntry {
  id: string;
  rule_id: string;
  status: "sending" | "sent" | "failed";
  created_at: string;
  sent_at: string | null;
  bookings: { customer_name: string; service: string } | null;
}

interface ReminderData {
  ready: boolean;
  rules: ReminderRule[];
  log: LogEntry[];
  services: string[];
}

export function describeMoment({
  moment,
  days,
}: Pick<ReminderRule, "moment" | "days">) {
  if (moment === "before" && days === 0) return "On the day";
  const count = `${days} ${days === 1 ? "day" : "days"}`;

  return moment === "before" ? `${count} before` : `${count} after`;
}

const logLabel = { sending: "Sending", sent: "Sent", failed: "Not sent" };
const round =
  "flex h-11 w-11 items-center justify-center rounded-full transition-colors";

export function ReminderManager() {
  const { showError, showSuccess } = useToast();
  const { confirm, modalProps } = useConfirmation();
  const [data, setData] = useState<ReminderData | null>(null);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState<
    (ReminderRuleInput & { id?: string }) | null
  >(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/reminders", {
        cache: "no-store",
      });

      if (!response.ok) throw new Error("Request failed");
      setData(await response.json());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async (rule: ReminderRuleInput & { id?: string }) => {
    const response = await fetch("/api/admin/reminders", {
      method: rule.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rule),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));

      showError("Not saved", body.error ?? "Please try again.");

      return false;
    }
    await load();

    return true;
  };

  const remove = (rule: ReminderRule) =>
    confirm(
      {
        title: "Delete reminder",
        message: `"${rule.name}" and its sending history will be deleted. This cannot be undone.`,
        confirmText: "Delete",
        isDestructive: true,
      },
      async () => {
        const response = await fetch(`/api/admin/reminders?id=${rule.id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          showError("Not deleted", "Please try again.");

          return;
        }
        await load();
      },
    );

  if (failed) {
    return (
      <div className="rounded-4xl bg-white p-10 text-center dark:bg-gray-800">
        <p className="m-0">The reminders could not be loaded.</p>
        <button
          className="mt-5 min-h-[48px] rounded-full bg-egp-green px-6 font-medium text-white"
          type="button"
          onClick={load}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2 sm:space-y-3">
      <section className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4 rounded-4xl rounded-br-[clamp(56px,10vw,140px)] bg-egp-green p-[clamp(18px,3vw,48px)] text-white dark:bg-gray-800">
        <div>
          <h2 className="m-0 text-[clamp(24px,3.4vw,50px)] font-light leading-[1.05] tracking-[-0.04em]">
            Emails at the right moment
          </h2>
          <p className="m-0 mt-3 flex max-w-xl sm:mt-5 items-start gap-3 text-brand-50">
            <MoonStar
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0"
              strokeWidth={1.6}
            />
            Clients only get them between {EARLIEST_SEND} and {LATEST_SEND},
            London time. Never at night.
          </p>
        </div>
        {data?.ready && (
          <button
            className="mr-[clamp(0px,5vw,70px)] flex min-h-[46px] items-center gap-2 rounded-full bg-egp-beige px-5 sm:min-h-[52px] sm:px-7 font-medium text-ink transition-colors hover:bg-white"
            type="button"
            onClick={() => setEditing({ ...REMINDER_TEMPLATES[0], name: "" })}
          >
            <Plus aria-hidden="true" className="h-5 w-5" />
            New reminder
          </button>
        )}
      </section>

      {!data ? (
        <div
          aria-label="Loading reminders"
          className="grid animate-pulse gap-3 md:grid-cols-2 xl:grid-cols-3"
          role="status"
        >
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-60 rounded-4xl bg-white dark:bg-gray-800"
            />
          ))}
        </div>
      ) : !data.ready ? (
        <p className="m-0 rounded-4xl bg-white p-5 dark:bg-gray-800">
          Reminders start working once the launch database script has been run.
        </p>
      ) : (
        <>
          {data.rules.length === 0 && (
            <div className="rounded-4xl bg-white p-[clamp(16px,2.4vw,36px)] dark:bg-gray-800">
              <h3 className="m-0 text-2xl font-light">
                Start with one of these
              </h3>
              <div className="mt-5 grid gap-3 md:grid-cols-3">
                {REMINDER_TEMPLATES.map((template) => (
                  <button
                    key={template.name}
                    className="rounded-3xl bg-egp-beige-lighter p-6 text-left transition-colors hover:bg-egp-beige dark:bg-gray-700 dark:hover:bg-gray-600"
                    type="button"
                    onClick={() => setEditing({ ...template })}
                  >
                    <span className="block text-lg font-medium">
                      {template.name}
                    </span>
                    <span className="mt-1 block text-gray-700 dark:text-gray-200">
                      {describeMoment(template)}, {template.send_time}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <ul className="m-0 grid list-none grid-cols-[minmax(0,1fr)] gap-2 p-0 sm:gap-3 md:grid-cols-2 2xl:grid-cols-3">
            <AnimatePresence initial={false} mode="popLayout">
              {data.rules.map((rule) => (
                <motion.li
                  key={rule.id}
                  layout
                  animate={{ opacity: 1, scale: 1 }}
                  className={`flex flex-col rounded-4xl p-[clamp(16px,2vw,32px)] transition-colors ${rule.is_active ? "bg-egp-beige dark:bg-gray-700" : "bg-white dark:bg-gray-800"}`}
                  exit={{ opacity: 0, scale: 0.96 }}
                  initial={{ opacity: 0, scale: 0.96 }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="m-0 min-w-0 text-lg font-medium">
                      {rule.name}
                    </h3>
                    <Switch
                      aria-label={`Send "${rule.name}"`}
                      className="-mr-2 -mt-1"
                      isSelected={rule.is_active}
                      onValueChange={async (isActive) => {
                        if (await save({ ...rule, is_active: isActive })) {
                          showSuccess(
                            isActive ? "Reminder on" : "Reminder off",
                            rule.name,
                          );
                        }
                      }}
                    />
                  </div>
                  <p className="m-0 mt-2 text-[clamp(22px,2.4vw,36px)] font-light leading-tight tracking-[-0.035em]">
                    {describeMoment(rule)}
                    <br />
                    at {rule.send_time.slice(0, 5)}
                  </p>
                  <p className="m-0 mt-2 line-clamp-2 sm:mt-4 text-gray-700 dark:text-gray-200">
                    {rule.services.length === 0
                      ? "All treatments"
                      : rule.services.join(", ")}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-2 sm:pt-6">
                    <p className="m-0 min-w-0 truncate text-sm">
                      {rule.subject}
                    </p>
                    <div className="-mr-2 flex shrink-0">
                      <button
                        aria-label={`Edit "${rule.name}"`}
                        className={`${round} hover:bg-white/70 dark:hover:bg-gray-600`}
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...rule,
                            send_time: rule.send_time.slice(0, 5),
                          })
                        }
                      >
                        <Pencil
                          aria-hidden="true"
                          className="h-[18px] w-[18px]"
                        />
                      </button>
                      <button
                        aria-label={`Delete "${rule.name}"`}
                        className={`${round} text-danger hover:bg-danger-50 dark:hover:bg-danger-100`}
                        type="button"
                        onClick={() => remove(rule)}
                      >
                        <Trash2
                          aria-hidden="true"
                          className="h-[18px] w-[18px]"
                        />
                      </button>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <section className="rounded-4xl bg-white p-[clamp(16px,2.4vw,36px)] dark:bg-gray-800">
            <h3 className="m-0 text-[clamp(22px,2vw,28px)] font-light tracking-[-0.025em]">
              Recently sent
            </h3>
            {data.log.length === 0 ? (
              <p className="m-0 mt-4 text-gray-600 dark:text-gray-300">
                Nothing sent yet.
              </p>
            ) : (
              <ul className="m-0 mt-4 list-none p-0">
                {data.log.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-gray-100 py-3.5 dark:border-gray-700"
                  >
                    <span className="min-w-0">
                      <span className="font-medium">
                        {entry.bookings?.customer_name ?? "Deleted booking"}
                      </span>{" "}
                      {
                        data.rules.find((rule) => rule.id === entry.rule_id)
                          ?.name
                      }
                    </span>
                    <span
                      className={
                        entry.status === "failed"
                          ? "font-medium text-danger"
                          : "text-sm text-gray-600 dark:text-gray-300"
                      }
                    >
                      {logLabel[entry.status]},{" "}
                      {new Date(
                        entry.sent_at ?? entry.created_at,
                      ).toLocaleString("en-GB", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                        timeZone: "Europe/London",
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {editing && (
        <ReminderEditor
          initial={editing}
          services={data?.services ?? []}
          onClose={() => setEditing(null)}
          onSave={async (rule) => {
            if (await save(rule)) {
              showSuccess("Reminder saved", rule.name);
              setEditing(null);
            }
          }}
        />
      )}
      <ConfirmationModal {...modalProps} />
    </div>
  );
}
