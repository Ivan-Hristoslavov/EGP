import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { findUs } from "@/content/find-us";

export const metadata: Metadata = {
  title: "Find Us",
  description: findUs.intro,
  alternates: {
    canonical: `${siteConfig.url}/find-us`,
  },
  openGraph: {
    title: `Find Us | ${siteConfig.name}`,
    description: findUs.intro,
    url: `${siteConfig.url}/find-us`,
  },
};

export default function FindUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
