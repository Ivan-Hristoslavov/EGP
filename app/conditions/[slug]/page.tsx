import type { Metadata } from "next";

import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import { ConsultationPanel } from "@/components/site/ConsultationPanel";
import { siteConfig } from "@/config/site";
import { cleanSlug, conditionTreatmentSlugs } from "@/lib/condition-treatments";
import { getConditions } from "@/lib/conditions";
import { canonicalUrl, defaultOgImages, toMetaDescription } from "@/lib/seo";
import { supabaseAdmin } from "@/lib/supabase";
import { formatPrice } from "@/lib/treatments";
import { getTreatments } from "@/lib/treatments-server";

export const revalidate = 300;

async function getCondition(slug: string) {
  const { data } = await supabaseAdmin
    .from("conditions")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  return data;
}

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const condition = await getCondition(slug);

  if (!condition) {
    return {
      title: `Condition Not Found | ${siteConfig.name}`,
    };
  }

  const title =
    (condition.seo_title || `${condition.title} Treatment`) +
    ` | ${siteConfig.name}`;
  const description = toMetaDescription(
    condition.seo_description || condition.description,
  );

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl(`/conditions/${slug}`),
    },
    openGraph: {
      title: condition.seo_title || `${condition.title} — Treatment options`,
      description,
      url: canonicalUrl(`/conditions/${slug}`),
      type: "website",
      locale: "en_GB",
      siteName: siteConfig.name,
      images: defaultOgImages(condition.title),
    },
    twitter: {
      card: "summary_large_image",
      title: condition.title,
      description,
      images: [canonicalUrl("/opengraph-image")],
    },
  };
}

export default async function ConditionPage({ params }: PageProps) {
  const { slug } = await params;
  const [condition, all, treatments] = await Promise.all([
    getCondition(slug),
    getConditions(),
    getTreatments(),
  ]);

  if (!all.some((item) => item.slug === slug)) {
    // Duplicates with a doubled dash lead to the clean address.
    if (all.some((item) => item.slug === cleanSlug(slug))) {
      permanentRedirect(`/conditions/${cleanSlug(slug)}`);
    }
    notFound();
  }
  if (!condition) notFound();
  const suited = conditionTreatmentSlugs(condition.treatments).flatMap(
    (item) => treatments.find((treatment) => treatment.slug === item) ?? [],
  );
  const related = all
    .filter(
      (item) => item.category === condition.category && item.slug !== slug,
    )
    .slice(0, 8);

  return (
    <>
      <section className="egp-panel bg-egp-beige">
        <div className="egp-wrap pb-[clamp(30px,3.84vw,61px)] pt-[clamp(19px,2.52vw,38px)]">
          <Link className="egp-link" href="/conditions">
            <span>Conditions</span>
          </Link>
          <h1 className="egp-h1 egp-rise m-0 mt-[clamp(19px,3.2vw,51px)] max-w-[14em]">
            {condition.title}
          </h1>
          <p className="egp-lead egp-rise m-0 mt-6 max-w-[36em]">
            {condition.description}
          </p>
        </div>
      </section>

      {suited.length > 0 && (
        <section className="egp-section">
          <div className="egp-wrap">
            <h2 className="egp-h2 m-0 mb-[clamp(19px,2.22vw,33px)]">
              Treatments
            </h2>
            <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
              {suited.map((item, index) => (
                <li
                  key={item.slug}
                  data-reveal="up"
                  data-reveal-delay={index % 2}
                >
                  <Link
                    className="flex h-full flex-col justify-between gap-10 rounded-4xl bg-paper p-[clamp(19px,2.22vw,33px)] no-underline transition-colors duration-500 ease-egp hover:bg-egp-beige"
                    href={`/services/${item.slug}`}
                  >
                    <span>
                      <span className="egp-h3 block">{item.fullName}</span>
                      <span className="mt-4 block leading-[1.65]">
                        {item.summary}
                      </span>
                    </span>
                    <span className="flex items-baseline justify-between gap-4">
                      <span className="text-muted">{item.durationLabel}</span>
                      <span className="text-xl font-light">
                        {formatPrice(item.price, item.priceFrom)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="egp-wrap pb-[clamp(38px,4.48vw,70px)] pt-8">
          <h2 className="egp-h3 m-0 mb-6">{condition.category}</h2>
          <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  className="egp-chip !whitespace-normal !bg-paper hover:!bg-egp-beige"
                  href={`/conditions/${item.slug}`}
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ConsultationPanel />
    </>
  );
}
