"use client";

import { Tab, Tabs } from "@heroui/react";
import type { DailyBookingPoint } from "@/lib/dashboard-analytics";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const grid = { stroke: "hsl(var(--heroui-default-200) / 0.25)" };

function shortLabel(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

function ChartInner({ data }: { data: DailyBookingPoint[] }) {
  return (
    <div className="h-[190px] sm:h-[280px]">
      <ResponsiveContainer height="100%" width="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, right: 14, left: 14, bottom: 0 }}
        >
          <defs>
            <linearGradient id="dashFillBook" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#8C9388" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#8C9388" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="dashFillCan" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--heroui-danger) / 0.12)" />
              <stop offset="100%" stopColor="hsl(var(--heroui-danger) / 0)" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" vertical={false} {...grid} />
          <XAxis
            axisLine={false}
            dataKey="date"
            interval="preserveStartEnd"
            tick={{ fill: "hsl(var(--heroui-default-600))", fontSize: 12 }}
            tickFormatter={shortLabel}
            tickLine={false}
          />
          <YAxis hide allowDecimals={false} domain={[0, "dataMax"]} />
          <Tooltip
            contentStyle={{
              borderRadius: 18,
              border: "1px solid hsl(var(--heroui-divider) / 0.5)",
              fontSize: 12,
              background: "hsl(var(--heroui-content1) / 0.95)",
            }}
            formatter={(value: number, name: string) => [
              value,
              name === "bookings" ? "Bookings" : "Cancellations",
            ]}
            labelFormatter={shortLabel}
          />
          <Area
            dataKey="cancellations"
            fill="url(#dashFillCan)"
            name="cancellations"
            stroke="hsl(var(--heroui-danger))"
            strokeDasharray="4 4"
            strokeWidth={1.75}
            type="monotone"
          />
          <Area
            dataKey="bookings"
            fill="url(#dashFillBook)"
            name="bookings"
            stroke="var(--chart-line)"
            strokeWidth={2.5}
            type="monotone"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DashboardBookingActivityChart(props: {
  series7: DailyBookingPoint[];
  series30: DailyBookingPoint[];
}) {
  return (
    <section className="h-full rounded-4xl bg-white p-[clamp(14px,2.2vw,34px)] [--chart-line:#464C45] dark:bg-gray-800 dark:[--chart-line:#D3C4A8]">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 className="m-0 text-[clamp(22px,2vw,28px)] font-light tracking-[-0.025em]">
          Bookings
        </h2>
        <p className="m-0 flex gap-5 text-sm">
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-1 w-5 rounded-full bg-[var(--chart-line)]"
            />
            Booked
          </span>
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="w-5 border-t-2 border-dashed border-danger"
            />
            Cancelled
          </span>
        </p>
      </div>
      <Tabs
        aria-label="Period"
        className="mt-4"
        classNames={{ tabList: "bg-paper dark:bg-gray-700", panel: "pt-3" }}
        radius="full"
      >
        <Tab key="7d" title="7 days">
          <ChartInner data={props.series7} />
        </Tab>
        <Tab key="30d" title="30 days">
          <ChartInner data={props.series30} />
        </Tab>
      </Tabs>
    </section>
  );
}
