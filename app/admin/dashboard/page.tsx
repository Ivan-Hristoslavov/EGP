"use client";

import type {
  DashboardAnalytics,
  UpcomingBookingRow,
} from "@/components/admin/dashboard/analytics-types";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { useCalendarTeam } from "@/app/admin/calendar/use-calendar-team";
import { DashboardBookingActivityChart } from "@/components/admin/dashboard/booking-activity-chart";
import { DashboardBookingDetailModal } from "@/components/admin/dashboard/booking-detail-modal";
import { CountUp } from "@/components/admin/dashboard/count-up";
import { DaySchedule } from "@/components/admin/dashboard/day-schedule";
import { DashboardServiceDistributionChart } from "@/components/admin/dashboard/service-distribution-chart";
import { DashboardTeamToday } from "@/components/admin/dashboard/team-today";
import { TodayPanel } from "@/components/admin/dashboard/today-panel";
import { ConfirmationModal } from "@/components/ConfirmationModal";
import { useToast } from "@/components/Toast";
import { useConfirmation } from "@/hooks/useConfirmation";
import { toDateKey } from "@/lib/booking-slots";
import { getPractitionerBadge } from "@/lib/calendar-practitioners";

interface Booking {
  id: string;
  customer_id: string | null;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  service: string;
  date: string;
  time: string;
  status: "scheduled" | "completed" | "cancelled" | "pending" | "confirmed";
  payment_status: "pending" | "paid" | "refunded";
  amount: number;
  team_member_id?: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

const getTodayString = () => toDateKey(new Date());

const money = (value: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(value);

const emptyAnalytics: DashboardAnalytics = {
  booking_series_7d: [],
  booking_series_30d: [],
  service_distribution: [],
  utilization: { week_booked: 0, capacity_proxy: 48, percent: 0 },
  revenue_prior_month: 0,
  revenue_mom_ratio: null,
};

export default function DashboardPage() {
  const router = useRouter();
  const { showError } = useToast();
  const { confirm, modalProps } = useConfirmation();
  const { members: teamMembers } = useCalendarTeam();
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingBooking, setViewingBooking] = useState<Booking | null>(null);
  const [stats, setStats] = useState({
    today_bookings: 0,
    monthly_revenue: 0,
    active_clients: 0,
    avg_rating: 0,
    avg_rating_count: 0,
  });
  const [recentActivity, setRecentActivity] = useState<
    { id: string; message: string; time: string }[]
  >([]);
  const [analytics, setAnalytics] =
    useState<DashboardAnalytics>(emptyAnalytics);
  const [upcomingBookings, setUpcomingBookings] = useState<
    UpcomingBookingRow[]
  >([]);

  const loadDashboardData = useCallback(async () => {
    try {
      const response = await fetch("/api/dashboard/stats", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        const data = await response.json();

        setStats({
          today_bookings: data.stats?.today_bookings || 0,
          monthly_revenue: data.stats?.monthly_revenue || 0,
          active_clients: data.stats?.active_clients || 0,
          avg_rating: Number(data.stats?.avg_rating) || 0,
          avg_rating_count: data.stats?.avg_rating_count ?? 0,
        });
        setRecentActivity(data.recentActivity || []);
        setUpcomingBookings(data.upcomingBookings || []);
        if (data.analytics) {
          setAnalytics({
            booking_series_7d: data.analytics.booking_series_7d || [],
            booking_series_30d: data.analytics.booking_series_30d || [],
            service_distribution: data.analytics.service_distribution || [],
            utilization:
              data.analytics.utilization || emptyAnalytics.utilization,
            revenue_prior_month: data.analytics.revenue_prior_month || 0,
            revenue_mom_ratio:
              data.analytics.revenue_mom_ratio === undefined
                ? null
                : data.analytics.revenue_mom_ratio,
          });
        }
      } else {
        console.error("Error loading dashboard stats:", response.statusText);
      }
    } catch (error) {
      console.error("Error loading dashboard stats:", error);
    }
  }, []);

  const loadBookings = useCallback(async () => {
    try {
      const from = new Date();

      from.setDate(from.getDate() - 14);
      const to = new Date();

      to.setDate(to.getDate() + 90);
      const dateFrom = from.toISOString().split("T")[0];
      const dateTo = to.toISOString().split("T")[0];
      const response = await fetch(
        `/api/bookings?date_from=${dateFrom}&date_to=${dateTo}&limit=500`,
        { method: "GET", headers: { "Content-Type": "application/json" } },
      );

      if (response.ok) {
        const data = await response.json();

        setBookings(data.bookings || []);
      } else {
        console.error("Error loading bookings:", response.statusText);
        setBookings([]);
      }
    } catch (error) {
      console.error("Error loading bookings:", error);
      setBookings([]);
    }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([loadDashboardData(), loadBookings()]);
    } finally {
      setLoading(false);
    }
  }, [loadBookings, loadDashboardData]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === "visible") loadDashboardData();
    }

    document.addEventListener("visibilitychange", handleVisibility);

    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [loadDashboardData]);

  const deleteBooking = (booking: Booking) =>
    confirm(
      {
        title: "Delete booking",
        message: `Delete the booking for ${booking.customer_name}? This cannot be undone.`,
        confirmText: "Delete",
        isDestructive: true,
      },
      () => removeBooking(booking),
    );

  const removeBooking = async (booking: Booking) => {
    try {
      const response = await fetch(`/api/bookings?id=${booking.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setBookings((prev) => prev.filter((b) => b.id !== booking.id));
        loadDashboardData();
      } else {
        showError("Booking not deleted", "Please try again.");
      }
    } catch (error) {
      console.error("Error deleting booking:", error);
      showError("Booking not deleted", "Please try again.");
    }
  };

  if (loading) {
    return (
      <div
        aria-label="Loading the dashboard"
        className="animate-pulse space-y-3"
        role="status"
      >
        <div className="h-80 rounded-4xl bg-white dark:bg-gray-800" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-36 rounded-4xl bg-white dark:bg-gray-800"
            />
          ))}
        </div>
        <div className="h-96 rounded-4xl bg-white dark:bg-gray-800" />
      </div>
    );
  }

  const today = getTodayString();
  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const next = upcomingBookings[0] ?? null;
  const change = analytics.revenue_mom_ratio;
  const figures = [
    {
      label: "Revenue this month",
      value: stats.monthly_revenue,
      format: money,
      note:
        change === null
          ? "Paid bookings"
          : `${change >= 0 ? "Up" : "Down"} ${Math.abs(Math.round(change * 100))}% on last month`,
      href: "/admin/payments",
      tone: "bg-egp-beige dark:bg-gray-800",
    },
    {
      label: "Bookings this week",
      value: analytics.utilization.week_booked,
      note: "Not counting cancelled",
      href: "/admin/calendar",
      tone: "bg-white dark:bg-gray-800",
    },
    {
      label: "Active clients",
      value: stats.active_clients,
      note: "Last 90 days",
      href: "/admin/customers",
      tone: "bg-egp-beige-lighter dark:bg-gray-800",
    },
    {
      label: "Average rating",
      value: stats.avg_rating,
      format: (value: number) => value.toFixed(1),
      note:
        stats.avg_rating_count === 0
          ? "No approved reviews yet"
          : `${stats.avg_rating_count} approved ${stats.avg_rating_count === 1 ? "review" : "reviews"}`,
      href: "/admin/reviews",
      tone: "bg-mist dark:bg-gray-800",
    },
  ];

  return (
    <div className="space-y-2 sm:space-y-3">
      <TodayPanel
        booking={next}
        greeting={greeting}
        practitioner={
          next ? getPractitionerBadge(teamMembers, next.team_member_id) : null
        }
        todayCount={stats.today_bookings}
      />

      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:gap-3 lg:grid-cols-4">
        {figures.map((figure, index) => (
          <li
            key={figure.label}
            className="egp-rise"
            style={{ "--i": index + 1 } as React.CSSProperties}
          >
            <Link
              className={`group flex h-full flex-col rounded-4xl p-[clamp(14px,1.9vw,30px)] transition-transform duration-500 ease-egp hover:-translate-y-1 ${figure.tone}`}
              href={figure.href}
            >
              <span className="flex items-start justify-between gap-2">
                {figure.label}
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 transition-transform duration-500 ease-egp group-hover:rotate-45"
                  strokeWidth={1.5}
                />
              </span>
              <span className="mt-2.5 sm:mt-6 text-[clamp(26px,3.4vw,52px)] font-light leading-none tracking-[-0.045em]">
                <CountUp format={figure.format} value={figure.value} />
              </span>
              <span className="mt-1.5 text-[13px] leading-snug text-gray-700 sm:mt-3 sm:text-sm dark:text-gray-300">
                {figure.note}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-2 sm:gap-3 xl:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
        <DaySchedule
          bookings={bookings}
          practitionerOf={(booking) =>
            getPractitionerBadge(teamMembers, booking.team_member_id)
          }
          selected={selectedDate}
          onDelete={deleteBooking}
          onSelect={setSelectedDate}
          onView={setViewingBooking}
        />
        <DashboardTeamToday
          bookings={bookings.filter((booking) => booking.date === selectedDate)}
          date={selectedDate}
          dayLabel={
            selectedDate === today
              ? "Today"
              : new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
                  "en-GB",
                  { weekday: "long", day: "numeric", month: "long" },
                )
          }
          members={teamMembers}
          nowMinutes={
            selectedDate === today
              ? now.getHours() * 60 + now.getMinutes()
              : null
          }
          onOpenCalendar={() => router.push("/admin/calendar")}
        />
      </div>

      <div className="grid gap-2 sm:gap-3 xl:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
        <DashboardBookingActivityChart
          series30={analytics.booking_series_30d}
          series7={analytics.booking_series_7d}
        />
        <DashboardServiceDistributionChart
          data={analytics.service_distribution}
        />
      </div>

      <section className="rounded-4xl bg-white p-[clamp(14px,2.2vw,34px)] dark:bg-gray-800">
        <h2 className="m-0 text-[clamp(22px,2vw,28px)] font-light tracking-[-0.025em]">
          Latest activity
        </h2>
        {recentActivity.length === 0 ? (
          <p className="m-0 mt-4 text-gray-600 dark:text-gray-300">
            No recent activity.
          </p>
        ) : (
          <ul className="m-0 mt-4 grid list-none gap-x-12 p-0 md:grid-cols-2">
            {recentActivity.slice(0, 8).map((activity) => (
              <li
                key={activity.id}
                className="flex justify-between gap-5 border-b border-gray-100 py-3.5 dark:border-gray-700"
              >
                <span className="min-w-0">{activity.message}</span>
                <span className="shrink-0 text-sm text-gray-600 dark:text-gray-300">
                  {activity.time}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmationModal {...modalProps} />
      <DashboardBookingDetailModal
        booking={viewingBooking}
        onClose={() => setViewingBooking(null)}
        onGoBookings={() => router.push("/admin/bookings")}
      />
    </div>
  );
}
