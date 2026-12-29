"use client";
import { Button, Card, Spinner } from "@heroui/react";
import { useState, useRef } from "react";
import { Plus } from "lucide-react";

import { DayOffBanner } from "./DayOffBanner";

import { isDayOffFeatureEnabled } from "@/config/feature-flags";
import { useDayOffPeriods, DayOffPeriod } from "@/hooks/useDayOffPeriods";

type RecurrenceOption = {
  value: string | "null";
  label: string;
};

const recurrenceOptions: RecurrenceOption[] = [
  { value: "null", label: "None" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

const defaultForm: DayOffPeriod = {
  title: "",
  description: "",
  start_date: "",
  end_date: "",
  show_banner: true,
  banner_message: "",
  is_recurring: false,
  recurrence_type: null,
};

type AdminDayOffManagerProps = {
  embedded?: boolean;
};

export function AdminDayOffManager({
  embedded = false,
}: AdminDayOffManagerProps) {
  // Horizontal drag-to-scroll helper for preview
  function DraggableScroll({ children }: { children: React.ReactNode }) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const isDraggingRef = useRef(false);
    const startXRef = useRef(0);
    const scrollLeftRef = useRef(0);

    const onMouseDown = (e: React.MouseEvent) => {
      const el = containerRef.current;

      if (!el) return;
      isDraggingRef.current = true;
      startXRef.current = e.pageX - el.offsetLeft;
      scrollLeftRef.current = el.scrollLeft;
      el.classList.add("cursor-grabbing");
    };

    const onMouseLeave = () => {
      isDraggingRef.current = false;
      containerRef.current?.classList.remove("cursor-grabbing");
    };

    const onMouseUp = () => {
      isDraggingRef.current = false;
      containerRef.current?.classList.remove("cursor-grabbing");
    };

    const onMouseMove = (e: React.MouseEvent) => {
      const el = containerRef.current;

      if (!el || !isDraggingRef.current) return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      const walk = (x - startXRef.current) * 1; // scroll-fastness

      el.scrollLeft = scrollLeftRef.current - walk;
    };

    const onTouchStart = (e: React.TouchEvent) => {
      const el = containerRef.current;

      if (!el) return;
      isDraggingRef.current = true;
      startXRef.current = e.touches[0].pageX - el.offsetLeft;
      scrollLeftRef.current = el.scrollLeft;
    };

    const onTouchMove = (e: React.TouchEvent) => {
      const el = containerRef.current;

      if (!el || !isDraggingRef.current) return;
      const x = e.touches[0].pageX - el.offsetLeft;
      const walk = (x - startXRef.current) * 1;

      el.scrollLeft = scrollLeftRef.current - walk;
    };

    const onTouchEnd = () => {
      isDraggingRef.current = false;
    };

    return (
      <div
        ref={containerRef}
        className="overflow-x-auto whitespace-nowrap cursor-grab select-none"
        onMouseDown={onMouseDown}
        onMouseLeave={onMouseLeave}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onTouchEnd={onTouchEnd}
        onTouchMove={onTouchMove}
        onTouchStart={onTouchStart}
      >
        {children}
      </div>
    );
  }
  const { periods, loading, error, addPeriod, updatePeriod, deletePeriod } =
    useDayOffPeriods();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<DayOffPeriod>(defaultForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [formError, setFormError] = useState("");

  if (!isDayOffFeatureEnabled) {
    return null;
  }

  const openAdd = () => {
    // Set start date to today when creating a new day-off period
    const today = new Date().toISOString().split("T")[0];

    setForm({
      ...defaultForm,
      start_date: today,
    });
    setEditingId(null);
    setShowModal(true);
    setFormError("");
  };
  const openEdit = (period: DayOffPeriod) => {
    setForm({ ...period });
    setEditingId(period.id || null);
    setShowModal(true);
    setFormError("");
  };
  const handleSave = async () => {
    setSaving(true);
    setFormError("");
    try {
      if (!form.title || !form.start_date || !form.end_date) {
        setFormError("Title, Start Date and End Date are required.");
        setSaving(false);

        return;
      }

      // Ensure recurrence_type is null when is_recurring is false
      const formData: DayOffPeriod = {
        ...form,
        recurrence_type: form.is_recurring ? form.recurrence_type : null,
      };

      if (editingId) {
        await updatePeriod({ ...formData, id: editingId });
      } else {
        await addPeriod(formData);
      }
      setShowModal(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not save changes.",
      );
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async () => {
    if (!deleteId) return;
    setSaving(true);
    try {
      await deletePeriod(deleteId);
      setDeleteId(null);
      setDeleteConfirm(false);
    } catch (err) {
      // handle error
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={
        embedded
          ? "mx-0 max-w-none space-y-4 p-0"
          : "mx-auto max-w-7xl space-y-8 p-4 md:p-8"
      }
    >
      {embedded ? (
        <div className="flex flex-col gap-3 rounded-3xl border border-default-200 bg-content1/80 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-default-100/20">
          <div>
            <h2 className="text-base font-medium text-foreground sm:text-lg">
              Day off periods
            </h2>
            <p className="mt-0.5 text-sm text-default-500">
              Non-working days and holiday ranges for booking blackouts.
            </p>
          </div>
          <Button
            aria-label="Add day off"
            color="primary"
            radius="lg"
            size="md"
            startContent={<Plus className="h-5 w-5" />}
            variant="flat"
            onPress={openAdd}
          >
            Add day off
          </Button>
        </div>
      ) : (
        <div className="mt-4 sm:mt-6 flex flex-col items-start justify-between gap-4 rounded-3xl bg-egp-green dark:bg-brand-600 p-5 sm:p-8 text-white md:flex-row md:items-center">
          <div>
            <h2 className="mb-2 text-2xl font-light tracking-[-0.02em] sm:text-3xl md:text-4xl">
              Day Off Periods
            </h2>
            <p className="text-brand-100">
              Manage your business&apos;s non-working days and holiday periods
            </p>
          </div>
          <Button
            aria-label="Add Day Off"
            className="bg-white/20 font-bold text-white shadow-lg backdrop-blur-sm"
            color="default"
            radius="full"
            size="lg"
            startContent={<Plus className="h-6 w-6" />}
            variant="flat"
            onPress={openAdd}
          >
            Add Day Off
          </Button>
        </div>
      )}

      {/* Main Content */}
      <Card
        shadow="none"
        className={
          embedded
            ? "overflow-hidden border border-default-200 bg-content1 shadow-sm dark:border-default-100/20"
            : "overflow-hidden border border-gray-100 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800"
        }
      >
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-10 sm:py-16">
            <Spinner color="primary" size="lg" />
            <p className="text-sm text-default-500">Loading periods…</p>
          </div>
        ) : (
          <>
            {error ? (
              <div className="border-l-4 border-danger bg-danger-50 p-4 text-danger-700 dark:bg-danger-100 dark:text-danger-700">
                <p>{error}</p>
              </div>
            ) : null}

            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                    <th className="px-4 sm:px-6 py-4 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Title
                    </th>
                    <th className="px-4 sm:px-6 py-4 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Period
                    </th>
                    <th className="px-4 sm:px-6 py-4 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Status
                    </th>
                    <th className="px-4 sm:px-6 py-4 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Message
                    </th>
                    <th className="px-4 sm:px-6 py-4 text-left text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Recurring
                    </th>
                    <th className="px-4 sm:px-6 py-4 text-right text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {periods.length === 0 && !loading && (
                    <tr>
                      <td
                        className="px-4 sm:px-6 py-8 sm:py-12 text-center"
                        colSpan={6}
                      >
                        <div className="flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
                          <svg
                            className="h-12 w-12 mb-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                            />
                          </svg>
                          <p className="text-lg font-medium">
                            No day off periods found
                          </p>
                          <p className="text-sm">
                            Click the "Add Day Off" button to create one
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                  {periods.map((p: DayOffPeriod) => (
                    <tr
                      key={p.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <td className="px-4 sm:px-6 py-4">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {p.title}
                        </div>
                        {p.description && (
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {p.description}
                          </div>
                        )}
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <div className="text-sm">
                          <span className="text-gray-700 dark:text-gray-300">
                            {p.start_date}
                          </span>
                          <span className="mx-2 text-gray-400">→</span>
                          <span className="text-gray-700 dark:text-gray-300">
                            {p.end_date}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        {p.show_banner ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                            Active Banner
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                            Hidden
                          </span>
                        )}
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <div className="max-w-xs truncate text-sm text-gray-500 dark:text-gray-400">
                          {p.banner_message || "-"}
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        {p.is_recurring ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-100 text-brand-800 dark:bg-brand-900/30 dark:text-brand-300">
                            {p.recurrence_type}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            -
                          </span>
                        )}
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            aria-label="Edit"
                            className="rounded-full p-2 hover:bg-brand-100 dark:hover:bg-brand-900 group transition-colors"
                            title="Edit"
                            onClick={() => openEdit(p)}
                          >
                            <svg
                              className="w-5 h-5 text-brand-600 group-hover:text-brand-800 dark:text-brand-400 dark:group-hover:text-brand-200"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                d="M16.862 5.487a2.25 2.25 0 113.182 3.182L8.25 20.463 4 21.75l1.287-4.25 11.575-11.575z"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                              />
                            </svg>
                          </button>
                          <button
                            aria-label="Delete"
                            className="rounded-full p-2 hover:bg-red-100 dark:hover:bg-red-900 group transition-colors"
                            title="Delete"
                            onClick={() => {
                              setDeleteId(p.id || null);
                              setDeleteConfirm(true);
                            }}
                          >
                            <svg
                              className="w-5 h-5 text-red-600 group-hover:text-red-800 dark:text-red-400 dark:group-hover:text-red-200"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                d="M6 18L18 6M6 6l12 12"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start lg:items-center justify-center z-50 animate-fade-in p-2 sm:p-4 md:p-6 lg:p-8 overflow-y-auto">
          <div className="w-full max-w-3xl xl:max-w-4xl bg-white dark:bg-gray-800 rounded-4xl shadow-2xl transition-all animate-fade-in-up overflow-hidden max-h-[90vh] sm:max-h-[85vh] lg:max-h-none lg:overflow-visible flex flex-col mt-6 lg:mt-0">
            {/* Header */}
            <div className="bg-white dark:bg-gray-800 px-4 sm:px-6 py-3 text-gray-900 dark:text-white sticky top-0 z-10 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-2xl bg-brand-600/10 flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-brand-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-medium">
                      {editingId
                        ? "Edit Day Off Period"
                        : "Add New Day Off Period"}
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 text-xs">
                      {editingId
                        ? "Update your day off period settings"
                        : "Create a new day off period for your business"}
                    </p>
                  </div>
                </div>
                <button
                  aria-label="Close"
                  className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-all duration-200"
                  onClick={() => setShowModal(false)}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M6 18L18 6M6 6l12 12"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 sm:p-5 space-y-4 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-4 overflow-y-auto lg:overflow-visible">
              {/* Left column: Basic Information */}
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl shadow-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all duration-200 text-sm"
                      placeholder="e.g., Christmas Holiday"
                      type="text"
                      value={form.title}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, title: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Description
                    </label>
                    <input
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl shadow-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all duration-200 text-sm"
                      placeholder="Optional description"
                      type="text"
                      value={form.description}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, description: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl shadow-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all duration-200 text-sm"
                      min={new Date().toISOString().split("T")[0]}
                      type="date"
                      value={form.start_date}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, start_date: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      End Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl shadow-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all duration-200 text-sm"
                      min={
                        form.start_date ||
                        new Date().toISOString().split("T")[0]
                      }
                      type="date"
                      value={form.end_date}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, end_date: e.target.value }))
                      }
                    />
                  </div>
                </div>

                {/* Info message about today's date */}
                {!editingId && (
                  <div className="p-3 bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800 rounded-2xl">
                    <div className="flex items-start gap-2">
                      <svg
                        className="w-4 h-4 text-brand-600 dark:text-brand-400 mt-0.5 flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                        />
                      </svg>
                      <div className="text-xs text-brand-700 dark:text-brand-300">
                        <p className="font-medium mb-1">
                          Today's date automatically disabled
                        </p>
                        <p>
                          When you create a day-off period starting today,
                          today's date will be immediately disabled in the
                          booking calendar to prevent new bookings.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              {/* Right column: Settings */}
              <div className="space-y-3">
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-3 space-y-3">
                  <h4 className="text-xs font-medium text-gray-900 dark:text-white">
                    Settings
                  </h4>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 bg-white dark:bg-gray-600 rounded-2xl border border-gray-200 dark:border-gray-500">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center">
                          <svg
                            className="w-3 h-3 text-brand-600 dark:text-brand-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              d="M15 17h5l-5 5v-5z"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                            />
                          </svg>
                        </div>
                        <div>
                          <label className="text-xs font-medium text-gray-900 dark:text-white">
                            Show Banner
                          </label>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Display a banner on your website
                          </p>
                        </div>
                      </div>
                      <input
                        checked={form.show_banner}
                        className="checkbox checkbox-primary checkbox-sm"
                        type="checkbox"
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            show_banner: e.target.checked,
                          }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between p-2 bg-white dark:bg-gray-600 rounded-2xl border border-gray-200 dark:border-gray-500">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                          <svg
                            className="w-3 h-3 text-green-600 dark:text-green-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                            />
                          </svg>
                        </div>
                        <div>
                          <label className="text-xs font-medium text-gray-900 dark:text-white">
                            Recurring
                          </label>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Repeat this period automatically
                          </p>
                        </div>
                      </div>
                      <input
                        checked={form.is_recurring}
                        className="checkbox checkbox-primary checkbox-sm"
                        type="checkbox"
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            is_recurring: e.target.checked,
                          }))
                        }
                      />
                    </div>
                  </div>

                  {form.show_banner && (
                    <div className="p-2 bg-white dark:bg-gray-600 rounded-2xl border border-gray-200 dark:border-gray-500">
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Banner Message
                      </label>
                      <textarea
                        className="w-full px-2 py-1 border border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded text-xs"
                        placeholder="Enter banner message to display"
                        rows={2}
                        value={form.banner_message}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            banner_message: e.target.value,
                          }))
                        }
                      />
                    </div>
                  )}

                  {form.is_recurring && (
                    <div className="p-2 bg-white dark:bg-gray-600 rounded-2xl border border-gray-200 dark:border-gray-500">
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Recurrence Type
                      </label>
                      <select
                        className="w-full px-2 py-1 border border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded text-xs"
                        value={form.recurrence_type || "null"}
                        onChange={(e) => {
                          const value =
                            e.target.value === "null" ? null : e.target.value;

                          setForm((f) => ({ ...f, recurrence_type: value }));
                        }}
                      >
                        {recurrenceOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              {/* Preview - full width, draggable horizontally on small screens */}
              <div className="lg:col-span-2 bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-3">
                <h4 className="text-xs font-medium text-gray-900 dark:text-white mb-2">
                  Preview
                </h4>
                <DraggableScroll>
                  <div className="inline-block min-w-[820px] sm:min-w-[1000px] md:min-w-[1100px] lg:min-w-full">
                    <DayOffBanner
                      key={`preview-${form.start_date}-${form.end_date}-${form.show_banner}-${form.banner_message}`}
                      previewPeriod={form}
                    />
                  </div>
                </DraggableScroll>
              </div>

              {formError && (
                <div className="lg:col-span-2 p-3 bg-red-50 dark:bg-red-900/30 border-l-4 border-red-500 text-red-700 dark:text-red-300 rounded-2xl">
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </svg>
                    <span className="text-xs">{formError}</span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="lg:col-span-2 flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                <button
                  className="px-4 sm:px-5 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full font-medium transition-all duration-200 text-sm"
                  disabled={saving}
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="px-4 sm:px-5 py-2 bg-egp-green hover:bg-egp-green-darker dark:bg-brand-600 text-white rounded-full font-semibold transition-all duration-200 disabled:opacity-50 text-sm min-w-[140px]"
                  disabled={saving}
                  onClick={handleSave}
                >
                  {saving ? (
                    <span className="flex items-center gap-1">
                      <svg
                        className="animate-spin h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          fill="currentColor"
                        />
                      </svg>
                      Saving...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M5 13l4 4L19 7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                        />
                      </svg>
                      {editingId ? "Update Period" : "Create Period"}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl shadow-2xl transition-all animate-fade-in-up">
            <div className="p-5 sm:p-8">
              <div className="flex items-center mb-4 sm:mb-6">
                <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mr-4">
                  <svg
                    className="w-6 h-6 text-red-600 dark:text-red-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-light tracking-[-0.02em] text-gray-900 dark:text-white">
                  Confirm Deletion
                </h3>
              </div>

              <p className="text-gray-500 dark:text-gray-400 mb-4 sm:mb-6">
                Are you sure you want to delete this day off period? This action
                cannot be undone.
              </p>

              <div className="flex justify-end gap-3">
                <button
                  className="btn btn-ghost"
                  disabled={saving}
                  onClick={() => {
                    setDeleteConfirm(false);
                    setDeleteId(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-error min-w-[100px]"
                  disabled={saving}
                  onClick={handleDelete}
                >
                  {saving ? (
                    <span className="flex items-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          fill="currentColor"
                        />
                      </svg>
                      Deleting...
                    </span>
                  ) : (
                    "Delete"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
