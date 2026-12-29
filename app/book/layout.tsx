import type { Metadata } from "next";

import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Book Appointment",
  description: "Your first discovery consultation is free.",
  alternates: {
    canonical: `${siteConfig.url}/book`,
  },
  openGraph: {
    title: `Book Appointment | ${siteConfig.name}`,
    description: "Your first discovery consultation is free.",
    url: `${siteConfig.url}/book`,
  },
};

export default function BookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
