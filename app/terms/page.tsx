import type { Metadata } from "next";

import { LegalPage } from "@/components/site/LegalPage";
import { getAdminProfile } from "@/lib/admin-profile";
import { canonicalUrl } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getAdminProfile();
  const companyName = profile?.company_name || "Company";
  const canonical = canonicalUrl("/terms");

  return {
    title: "Terms & Conditions",
    description: `Terms and conditions for ${companyName} aesthetic services. Premier aesthetic clinic covering South West London.`,
    alternates: {
      canonical,
    },
    openGraph: {
      title: `Terms & Conditions | ${companyName}`,
      description: `Terms and conditions for ${companyName} aesthetic services.`,
      url: canonical,
      type: "website",
      siteName: companyName,
    },
  };
}

export default function TermsPage() {
  return <LegalPage page="terms" title="Terms & Conditions" />;
}
