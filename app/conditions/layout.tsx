import type { Metadata } from "next";

import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Conditions",
  description: siteConfig.seo.defaultDescription,
  alternates: {
    canonical: `${siteConfig.url}/conditions`,
  },
  openGraph: {
    title: `Conditions | ${siteConfig.name}`,
    description: siteConfig.seo.defaultDescription,
    url: `${siteConfig.url}/conditions`,
  },
};

export default function ConditionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
