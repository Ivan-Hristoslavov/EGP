import "@/styles/globals.css";
import { Metadata, Viewport } from "next";
import clsx from "clsx";
// Removed Inter - using our custom fonts
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import { Providers } from "./providers";

import { ToastProvider } from "@/components/Toast";
import HashNavigation from "@/components/HashNavigation";
import { FirstVisitDiscountFormWrapper } from "@/components/FirstVisitDiscountFormWrapper";
import CookieConsentModal from "@/components/CookieConsentModal";
import LayoutMain from "@/components/LayoutMain";
import { getAdminProfile, toPublicProfile } from "@/lib/admin-profile";
import { formatOpeningHours } from "@/lib/opening-hours";
import { TREATMENT_CATEGORIES } from "@/lib/treatments";
import { getTreatments } from "@/lib/treatments-server";
import { createClient } from "@/lib/supabase/server";
import { siteConfig } from "@/config/site";
import { canonicalUrl, defaultOgImages, sameAsFromSiteConfig } from "@/lib/seo";

// Using Montserrat font loaded via CSS @font-face

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getAdminProfile();
  const companyName = profile?.company_name || siteConfig.name;
  const description = siteConfig.seo.defaultDescription;
  const ogImages = defaultOgImages(`${companyName} — London aesthetic clinic`);
  const twitterHandle =
    process.env.NEXT_PUBLIC_TWITTER_HANDLE?.replace(/^@/, "") ||
    "egpaesthetics";

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: siteConfig.seo.defaultTitle,
      template: `%s | ${companyName}`,
    },
    description,
    keywords: siteConfig.seo.keywords,
    authors: [{ name: companyName, url: siteConfig.url }],
    creator: companyName,
    publisher: companyName,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    icons: {
      icon: [{ url: "/fav/LOGO.png", type: "image/png" }],
      shortcut: "/fav/LOGO.png",
      apple: "/fav/LOGO.png",
    },
    openGraph: {
      ...siteConfig.seo.openGraph,
      title: siteConfig.seo.defaultTitle,
      description,
      siteName: companyName,
      url: siteConfig.url,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.seo.defaultTitle,
      description,
      images: [canonicalUrl("/opengraph-image")],
      creator: twitterHandle ? `@${twitterHandle}` : undefined,
      site: twitterHandle ? `@${twitterHandle}` : undefined,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
      yandex: process.env.YANDEX_VERIFICATION,
      yahoo: process.env.YAHOO_VERIFICATION,
    },
    other: {
      "geo.region": "GB-LND",
      "geo.placename": "London",
      "geo.position": "51.4708;-0.1389",
      ICBM: "51.4708, -0.1389",
      "DC.title": siteConfig.seo.defaultTitle,
      "DC.description": description,
      "DC.subject":
        "Aesthetic Clinic London, Aesthetic Treatments, Facial Aesthetics",
      "DC.creator": companyName,
      "DC.publisher": companyName,
      "DC.contributor": companyName,
      "DC.date": new Date().toISOString(),
      "DC.type": "Service",
      "DC.format": "text/html",
      "DC.identifier": siteConfig.url,
      "DC.language": "en",
      "DC.coverage": "South West London",
      "DC.rights": `Copyright © ${new Date().getFullYear()} EGP. All rights reserved.`,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#FFFFFF" },
  ],
};

/** Supabase-backed shell (profile, pricing cards, admin_settings) must not freeze at build time. */
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Fetch admin profile data once at the layout level
  const adminProfile = await getAdminProfile();

  // Fetch pricing cards and admin settings data for structured data (areas table not used)
  const supabase = createClient();
  const { data: pricingCards } = await supabase
    .from("pricing_cards")
    .select("*")
    .eq("is_enabled", true)
    .order("order", { ascending: true });

  const { data: adminSettings } = await supabase
    .from("admin_settings")
    .select("*");

  const [{ data: workingHours }, treatments] = await Promise.all([
    supabase
      .from("working_hours")
      .select("day_of_week, start_time, end_time, is_working_day"),
    getTreatments(),
  ]);

  const menu = TREATMENT_CATEGORIES.map((category) => ({
    ...category,
    items: treatments
      .filter((treatment) => treatment.category === category.slug)
      .map(({ slug, name }) => ({ slug, name })),
  })).filter((category) => category.items.length > 0);

  // Convert admin settings to object
  const settingsMap: { [key: string]: any } = {};

  adminSettings?.forEach((setting) => {
    try {
      settingsMap[setting.key] = JSON.parse(setting.value);
    } catch {
      settingsMap[setting.key] = setting.value;
    }
  });

  // Create structured data for the business
  const structuredData = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "MedicalBusiness", "HealthAndBeautyBusiness"],
    "@id": `${siteConfig.url}#business`,
    name: adminProfile?.company_name || "EGP",
    description: siteConfig.description,
    url: siteConfig.url,
    telephone: adminProfile?.phone || siteConfig.contact.phone,
    email: adminProfile?.business_email || "",
    founder: {
      "@type": "Person",
      name: adminProfile?.name || "Admin User",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress:
        adminProfile?.company_address?.split(",")[0]?.trim() ||
        "809 Wandsworth Road",
      addressLocality: settingsMap.businessCity || "London",
      addressRegion: "South West London",
      postalCode: settingsMap.businessPostcode || "SW8 3JH",
      addressCountry: "GB",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 51.4708,
      longitude: -0.1389,
    },
    areaServed: [],
    serviceType: pricingCards?.map((card) => card.title) || [],
    openingHoursSpecification: (workingHours ?? [])
      .filter((row) => row.is_working_day && row.start_time && row.end_time)
      .map((row) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ][row.day_of_week],
        opens: row.start_time.slice(0, 5),
        closes: row.end_time.slice(0, 5),
      })),
    priceRange: "££",
    paymentAccepted: ["Cash", "Credit Card", "Bank Transfer"],
    currenciesAccepted: "GBP",
    vatNumber: settingsMap.vatNumber || "",
    registrationNumber: settingsMap.registrationNumber || "",
    mcsNumber: settingsMap.mcsNumber || "",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Aesthetic Treatments",
      itemListElement:
        pricingCards?.map((card) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: card.title,
            ...(card.subtitle ? { description: card.subtitle } : {}),
          },
        })) || [],
    },
    sameAs: sameAsFromSiteConfig(),
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.url}#website`,
    name: adminProfile?.company_name || siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: "en-GB",
    publisher: { "@id": `${siteConfig.url}#business` },
  };

  return (
    <html suppressHydrationWarning lang="en-GB">
      <head>
        <link href="/fav/LOGO.png" rel="icon" type="image/png" />
        <link href="/fav/LOGO.png" rel="shortcut icon" />
        <link href="/fav/LOGO.png" rel="apple-touch-icon" />
        <link href="/manifest.json" rel="manifest" />
        <meta content="#ffffff" name="msapplication-TileColor" />
        <meta content="EGP" name="application-name" />
        <meta content="yes" name="apple-mobile-web-app-capable" />
        <meta content="default" name="apple-mobile-web-app-status-bar-style" />
        <meta content="EGP" name="apple-mobile-web-app-title" />
        <meta content="yes" name="mobile-web-app-capable" />
        <meta content="/browserconfig.xml" name="msapplication-config" />
        <script
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
          type="application/ld+json"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema),
          }}
          type="application/ld+json"
        />

        {/* Google tag (gtag.js) */}
        {process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('consent', 'default', {
                    analytics_storage: 'denied',
                    ad_storage: 'denied',
                    ad_user_data: 'denied',
                    ad_personalization: 'denied',
                  });
                  gtag('js', new Date());
                  gtag('config', '${process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID}');
                `,
              }}
            />
          </>
        )}
      </head>
      <body
        suppressHydrationWarning
        className={clsx(
          "min-h-screen bg-background font-sans text-foreground antialiased",
        )}
      >
        <ToastProvider>
          <Providers initialAdminProfile={toPublicProfile(adminProfile)}>
            <HashNavigation />
            <LayoutMain
              hours={formatOpeningHours(workingHours ?? [])}
              menu={menu}
              pressEnabled={
                settingsMap.press_page_enabled === true ||
                settingsMap.press_page_enabled === "true"
              }
            >
              {children}
            </LayoutMain>
            {/* First-visit discount popup (client) */}
            <FirstVisitDiscountFormWrapper />
            {/* GDPR & Cookies Consent Modal */}
            <CookieConsentModal />
          </Providers>
        </ToastProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
