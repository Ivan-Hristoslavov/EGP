"use client";

import { Button, Input, Select, SelectItem } from "@heroui/react";
import type { CalendarView } from "./use-calendar-bookings";

import { Search } from "lucide-react";

import { formLayout, inputClassNames } from "@/config/design-system";

const toolbarLabelClassNames = {
  ...inputClassNames,
  label: "text-xs font-medium text-default-600",
};

interface CalendarToolbarProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  selectedDate: string;
  onSelectedDateChange: (value: string) => void;
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
}

const viewOptions: { id: CalendarView; label: string }[] = [
  { id: "month", label: "Month" },
  { id: "week", label: "Week" },
  { id: "day", label: "Day" },
];

export function CalendarToolbar({
  searchTerm,
  onSearchTermChange,
  statusFilter,
  onStatusFilterChange,
  selectedDate,
  onSelectedDateChange,
  view,
  onViewChange,
}: CalendarToolbarProps) {
  return (
    <div>
      <div
        className={`rounded-3xl bg-content1 p-3 sm:p-4 ${formLayout.sectionGap}`}
      >
        <div className="flex flex-col gap-2 sm:gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-3">
            <Input
              className="max-lg:col-span-2"
              classNames={toolbarLabelClassNames}
              label="Search"
              placeholder="Name, service, email…"
              startContent={
                <Search className="h-4 w-4 shrink-0 text-default-400" />
              }
              type="text"
              value={searchTerm}
              onValueChange={onSearchTermChange}
            />

            <Select
              classNames={toolbarLabelClassNames}
              label="Status"
              selectedKeys={[statusFilter]}
              onSelectionChange={(keys) => {
                const v = Array.from(keys)[0] as string;

                onStatusFilterChange(v || "all");
              }}
            >
              <SelectItem key="all">All status</SelectItem>
              <SelectItem key="pending">Pending</SelectItem>
              <SelectItem key="scheduled">Scheduled</SelectItem>
              <SelectItem key="confirmed">Confirmed</SelectItem>
              <SelectItem key="completed">Completed</SelectItem>
              <SelectItem key="cancelled">Cancelled</SelectItem>
            </Select>

            <Input
              classNames={toolbarLabelClassNames}
              label="Date"
              type="date"
              value={selectedDate}
              onChange={(e) => onSelectedDateChange(e.target.value)}
            />
          </div>

          <div className="flex w-full flex-col gap-3 lg:w-auto lg:max-w-[min(100%,22rem)] lg:flex-shrink-0 lg:self-end">
            <div className="min-w-0 w-full">
              <div
                aria-label="Calendar view"
                className="flex rounded-full bg-default-100/90 p-1 ring-1 ring-default-200/60 dark:bg-default-50/10 dark:ring-default-100/15"
                role="group"
              >
                {viewOptions.map(({ id, label }) => {
                  const isActive = view === id;

                  return (
                    <Button
                      radius="full"
                      key={id}
                      className="min-h-10 flex-1 rounded-full px-2 text-xs font-semibold sm:min-h-11 sm:px-3 sm:text-sm"
                      color={isActive ? "primary" : "default"}
                      variant={isActive ? "solid" : "light"}
                      onPress={() => onViewChange(id)}
                    >
                      {label}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
