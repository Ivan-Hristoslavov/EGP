import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { canonicalUrl } from "@/lib/seo";

// Default for /services; every page below it that sets its own metadata overrides this.
export const metadata: Metadata = {
  title: "Aesthetic Treatments & Prices in London",
  description: siteConfig.seo.defaultDescription,
  alternates: {
    canonical: canonicalUrl("/services"),
  },
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
