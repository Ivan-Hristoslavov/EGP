import type { LucideIcon } from "lucide-react";

import {
  BellRing,
  Calendar,
  CalendarDays,
  CreditCard,
  FileEdit,
  Image as ImageIcon,
  Images,
  Info,
  LayoutDashboard,
  Mail,
  Newspaper,
  Package,
  Share2,
  Star,
  User,
  Users,
  UsersRound,
} from "lucide-react";

export interface AdminNavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  /** Other words the owner may type in the page search. */
  keywords?: string;
}

/** Developer-only tools (hidden from the live admin menu, still reachable by URL). */
const SHOW_DEV_TOOLS = process.env.NODE_ENV === "development";

/** The admin pages, grouped by what the owner does with them. */
export const adminNavigation: Array<{ label: string; items: AdminNavItem[] }> =
  [
    {
      label: "Daily work",
      items: [
        {
          name: "Dashboard",
          href: "/admin/dashboard",
          icon: LayoutDashboard,
          keywords: "home overview today",
        },
        {
          name: "Bookings",
          href: "/admin/bookings",
          icon: CalendarDays,
          keywords: "appointments",
        },
        {
          name: "Calendar",
          href: "/admin/calendar",
          icon: Calendar,
          keywords: "hours availability day off closed",
        },
        {
          name: "Customers",
          href: "/admin/customers",
          icon: Users,
          keywords: "clients",
        },
        {
          name: "Payments",
          href: "/admin/payments",
          icon: CreditCard,
          keywords: "money deposit refund",
        },
        {
          name: "Reminders",
          href: "/admin/reminders",
          icon: BellRing,
          keywords: "email notifications follow up",
        },
      ],
    },
    {
      label: "Website content",
      items: [
        {
          name: "Services",
          href: "/admin/services",
          icon: Package,
          keywords: "treatments prices categories",
        },
        {
          name: "Team",
          href: "/admin/team",
          icon: UsersRound,
          keywords: "practitioners staff",
        },
        {
          name: "Gallery",
          href: "/admin/gallery",
          icon: ImageIcon,
          keywords: "before after results photos",
        },
        { name: "Reviews", href: "/admin/reviews", icon: Star },
        {
          name: "Blog",
          href: "/admin/blog",
          icon: FileEdit,
          keywords: "articles posts",
        },
        {
          name: "Press",
          href: "/admin/press",
          icon: Newspaper,
          keywords: "awards",
        },
        { name: "About", href: "/admin/about", icon: Info },
        {
          name: "Social Media",
          href: "/admin/social",
          icon: Share2,
          keywords: "instagram facebook tiktok",
        },
        {
          name: "Hero Section",
          href: "/admin/hero-section",
          icon: Images,
          keywords: "home page headline photo",
        },
      ],
    },
    {
      label: "Settings",
      items: [
        {
          name: "Profile",
          href: "/admin/profile",
          icon: User,
          keywords: "password phone address legal terms privacy",
        },
        ...(SHOW_DEV_TOOLS
          ? [{ name: "Test Email", href: "/admin/test-email", icon: Mail }]
          : []),
      ],
    },
  ];

export const isNavItemActive = (pathname: string | null, href: string) =>
  pathname === href || !!pathname?.startsWith(`${href}/`);
