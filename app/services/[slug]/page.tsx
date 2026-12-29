import type { Metadata } from "next";
import type { CopyPart, Treatment, TreatmentCopy } from "@/lib/treatments";

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { BeforeAfter } from "@/components/site/BeforeAfter";
import { Chapter } from "@/components/site/Chapter";
import { TreatmentBar } from "@/components/site/TreatmentBar";
import { TreatmentList } from "@/components/site/TreatmentList";
import { siteConfig } from "@/config/site";
import { mission } from "@/content/home";
import { getGalleryPairs } from "@/lib/home-data";
import { canonicalUrl, defaultOgImages, toMetaDescription } from "@/lib/seo";
import {
  FREE_CONSULTATION_SLUG,
  TREATMENT_CATEGORIES,
  bookingHref,
  categoryName,
  formatMinutes,
  formatPrice,
} from "@/lib/treatments";
import {
  getServiceRecord,
  getTreatmentCopy,
  getTreatments,
} from "@/lib/treatments-server";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const paragraphs = (text: string | null | undefined): string[] =>
  (text ?? "")
    .split(/\n\s*\n|\r?\n/)
    .map((part) => part.trim())
    .filter(Boolean);

/**
 * A treatment from the menu, or any other active service in the database
 * (older services and the ones behind the "concerns" pages) in the same shape.
 */
const loadTreatment = cache(
  async (
    slug: string,
  ): Promise<{ treatment: Treatment; copy: TreatmentCopy } | null> => {
    const [treatments, record] = await Promise.all([
      getTreatments(),
      getServiceRecord(slug),
    ]);
    const listed = treatments.find((item) => item.slug === slug);
    const written = getTreatmentCopy(slug);

    if (listed && written) return { treatment: listed, copy: written };
    if (!record) return null;

    const price = Number(record.price);

    return {
      treatment: listed ?? {
        slug,
        name: record.name,
        fullName: record.name,
        category: "face",
        price,
        priceFrom: false,
        priceLabel: null,
        duration: record.duration,
        durationLabel: formatMinutes(record.duration),
        downtimeDays: record.downtime_days ?? 0,
        downtimeLabel: record.downtime_days
          ? `${record.downtime_days} ${record.downtime_days === 1 ? "day" : "days"}`
          : null,
        resultsLabel: null,
        resultLabel: null,
        consultation: null,
        summary: record.description ?? "",
        keywords: [],
        related: [],
        originalPrice: null,
        discountPercentage: null,
        bookable: true,
      },
      copy: {
        subtitle: null,
        intro: [
          ...paragraphs(record.description),
          ...paragraphs(record.details),
        ],
        benefitsLead: [],
        benefits: record.benefits ?? [],
        benefitsNote: [],
        sections: [
          { title: "Recovery", text: paragraphs(record.aftercare) },
          {
            title: "Your Treatment Plan",
            text: paragraphs(record.preparation),
          },
        ].filter((section) => section.text.length > 0),
      },
    };
  },
);

const findCategory = (slug: string) =>
  TREATMENT_CATEGORIES.find((item) => item.slug === slug);

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = findCategory(slug);
  const loaded = category ? null : await loadTreatment(slug);

  if (!category && !loaded) return {};

  const name = category ? category.name : loaded!.treatment.fullName;
  const description = toMetaDescription(
    category
      ? `${category.name}: our treatments at ${siteConfig.name}.`
      : loaded!.copy.intro[0] || loaded!.treatment.summary,
  );
  const title = `${name} | ${siteConfig.name}`;
  const url = canonicalUrl(`/services/${slug}`);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale: "en_GB",
      siteName: siteConfig.name,
      images: defaultOgImages(name),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [canonicalUrl("/opengraph-image")],
    },
  };
}

/** Lines such as "1. Support skin renewal" are headings in the documents. */
const isHeading = (text: string) => /^(\d\. )?[A-Z][^.!?:]{2,48}$/.test(text);

/** The clinic's paragraphs; lines starting with "- " become one list. */
function Copy({ items }: { items: string[] }) {
  const blocks: Array<string | string[]> = [];

  for (const item of items) {
    const last = blocks[blocks.length - 1];

    if (!item.startsWith("- ")) blocks.push(item);
    else if (Array.isArray(last)) last.push(item.slice(2));
    else blocks.push([item.slice(2)]);
  }

  return blocks.map((block, index) =>
    Array.isArray(block) ? (
      <Bullets key={index} items={block} />
    ) : isHeading(block) ? (
      <p key={index} className="m-0 mt-3 font-semibold first:mt-0">
        {block}
      </p>
    ) : (
      <p key={index} className="m-0">
        {block}
      </p>
    ),
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
      {items.map((item) => (
        <li key={item} className="flex gap-4">
          <span
            aria-hidden="true"
            className="mt-[0.6em] h-2 w-5 shrink-0 rounded-full bg-sand"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Chapters({ items }: { items: CopyPart[] }) {
  if (items.length === 0) return null;

  return (
    <section className="egp-wrap flex flex-col gap-2 md:gap-[clamp(27px,3.2vw,49px)] pb-[clamp(38px,4.48vw,67px)]">
      {items.map((item) => (
        <Chapter key={item.title} title={item.title}>
          <Copy items={item.text} />
        </Chapter>
      ))}
    </section>
  );
}

export default async function ServicePage({ params }: PageProps) {
  const { slug } = await params;
  const category = findCategory(slug);

  if (category) {
    return (
      <TreatmentList
        initialCategory={category.slug}
        treatments={await getTreatments()}
      />
    );
  }

  const loaded = await loadTreatment(slug);

  if (!loaded) notFound();

  const { treatment, copy } = loaded;
  const [treatments, record] = await Promise.all([
    getTreatments(),
    getServiceRecord(slug),
  ]);
  const pairs = record ? await getGalleryPairs(4, { id: record.id, slug }) : [];
  const price = formatPrice(treatment.price, treatment.priceFrom);
  const isConsultation = slug === FREE_CONSULTATION_SLUG;
  const bookLabel =
    treatment.bookable && !isConsultation
      ? "Book now"
      : "Book a free consultation";
  const href = bookingHref(treatment);
  const [lead, ...about] = copy.intro.length ? copy.intro : [treatment.summary];

  const glance = [
    { label: "Price", value: treatment.priceLabel ?? price },
    { label: "Duration", value: treatment.durationLabel },
    { label: "Downtime", value: treatment.downtimeLabel },
    { label: "Results Last", value: treatment.resultsLabel },
    { label: "Result", value: treatment.resultLabel },
    { label: "Consultation", value: treatment.consultation },
  ].filter((item) => item.value);

  const tones = ["bg-egp-beige", "bg-paper", "bg-egp-beige-lighter"];
  const dots = ["bg-ink", "bg-sage", "bg-sand"];
  const expectIndex = copy.sections.findIndex((section) => section.parts);
  const expect = copy.sections[expectIndex];
  const before =
    expectIndex < 0 ? copy.sections : copy.sections.slice(0, expectIndex);
  const after = expectIndex < 0 ? [] : copy.sections.slice(expectIndex + 1);

  const related = treatment.related
    .map((other) => treatments.find((item) => item.slug === other))
    .filter((item): item is Treatment => Boolean(item))
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: treatment.fullName,
    description: toMetaDescription(lead),
    url: canonicalUrl(`/services/${slug}`),
    provider: { "@type": "MedicalBusiness", name: siteConfig.name },
    areaServed: "London",
    offers: {
      "@type": "Offer",
      price: treatment.price,
      priceCurrency: "GBP",
    },
  };

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
        type="application/ld+json"
      />
      <section className="egp-panel bg-egp-beige">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-stretch gap-y-2">
          <div className="flex min-w-0 flex-[1_1_560px] flex-col items-start justify-center gap-4 md:gap-5 pr-4 pl-[max(clamp(16px,2.96vw,30px),calc(48.9vw-590px))] py-[clamp(22px,3.2vw,51px)]">
            <Link
              className="egp-chip egp-rise -ml-1"
              href={`/services/${treatment.category}`}
            >
              {categoryName(treatment.category)}
            </Link>
            <h1
              className="egp-rise m-0 text-balance text-[clamp(28px,3vw,40px)] font-light leading-[1.02] tracking-[-0.04em]"
              style={{ "--i": 1 } as React.CSSProperties}
            >
              {treatment.name}
            </h1>
            {copy.subtitle && (
              <p
                className="egp-rise m-0 text-lg font-medium"
                style={{ "--i": 1 } as React.CSSProperties}
              >
                {copy.subtitle}
              </p>
            )}
            <p
              className="egp-lead egp-rise m-0 max-w-[32em]"
              style={{ "--i": 2 } as React.CSSProperties}
            >
              {lead}
            </p>
            <div
              className="egp-rise mt-2 flex flex-wrap items-center gap-x-6 gap-y-3"
              style={{ "--i": 3 } as React.CSSProperties}
            >
              <Link className="egp-btn" href={href}>
                {bookLabel}
              </Link>
              <p className="m-0 text-base">
                {treatment.originalPrice != null && (
                  <s className="mr-2 text-soft">
                    {formatPrice(treatment.originalPrice)}
                  </s>
                )}
                <strong className="font-semibold">{price}</strong>
              </p>
            </div>
          </div>
          <div className="min-w-0 flex-[1_1_420px] p-[clamp(10px,1.2vw,18px)]">
            <div className="egp-contour h-full min-h-[clamp(190px,35.2vw,512px)]">
              <Image
                fill
                priority
                alt={
                  record?.image_url
                    ? treatment.name
                    : "Treatment room at the EGP clinic"
                }
                className="egp-settle object-cover object-[62%_50%]"
                quality={90}
                sizes="(min-width: 1000px) 45vw, 100vw"
                src={record?.image_url || "/images/site/room.jpg"}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="egp-wrap pt-[clamp(27px,3.2vw,46px)]">
        <h2 className="sr-only">At a Glance</h2>
        <dl className="m-0 grid grid-cols-2 gap-2.5 lg:flex">
          {glance.map((item, index) => (
            <div
              key={item.label}
              className={`min-w-0 flex-1 rounded-3xl p-[clamp(18px,1.63vw,24px)] ${index % 2 ? "bg-paper" : "bg-egp-beige-lighter"} ${index === 0 && glance.length % 2 ? "max-lg:col-span-2" : ""}`}
              data-reveal="up"
              data-reveal-delay={index}
            >
              <dt className="text-sm text-soft">{item.label}</dt>
              <dd
                className={`m-0 mt-2 font-light leading-[1.3] tracking-[-0.02em] ${(item.value ?? "").length > 24 ? "text-base font-normal tracking-normal" : "text-[clamp(17px,1.4vw,20px)]"}`}
              >
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="egp-wrap egp-section grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-start gap-x-20 gap-y-6 md:gap-y-7">
        {about.length > 0 && (
          <div className="flex max-w-[36em] flex-col gap-5 text-[clamp(16px,1.25vw,18px)] leading-[1.7]">
            <Copy items={about} />
          </div>
        )}
        {copy.benefits.length > 0 && (
          <div className="rounded-4xl bg-egp-beige p-[clamp(21px,2.52vw,38px)]">
            <h2 className="egp-h3 m-0 mb-6" data-reveal="up">
              Benefits
            </h2>
            {copy.benefitsLead.map((text) => (
              <p key={text} className="m-0 mb-5 text-base font-medium">
                {text}
              </p>
            ))}
            <div className="text-base leading-[1.5]">
              <Bullets items={copy.benefits} />
            </div>
            {copy.benefitsNote.map((text) => (
              <p key={text} className="mb-0 mt-6 leading-relaxed text-muted">
                {text}
              </p>
            ))}
          </div>
        )}
      </section>

      <Chapters items={before} />

      {expect?.parts && (
        <section className="egp-wrap egp-section">
          <h2
            className="egp-h2 m-0 mb-[clamp(19px,2.22vw,36px)]"
            data-reveal="up"
          >
            {expect.title}
          </h2>
          {expect.text.length > 0 && (
            <div className="mb-6 md:mb-6 flex max-w-[40em] flex-col gap-4 text-base leading-[1.7]">
              <Copy items={expect.text} />
            </div>
          )}
          <div
            className={`grid gap-3.5 ${expect.parts.length > 2 ? "md:grid-cols-3" : "md:grid-cols-2"}`}
          >
            {expect.parts.map((part, index) => (
              <div
                key={part.title}
                className={`rounded-4xl ${tones[index % 3]}`}
                data-reveal="up"
                data-reveal-delay={index}
              >
                <div className="flex flex-col gap-3.5 p-[clamp(19px,1.78vw,27px)] text-base leading-[1.65]">
                  <span
                    aria-hidden="true"
                    className={`h-3 w-16 rounded-full ${dots[index % 3]}`}
                  />
                  <h3 className="m-0 mt-1 text-[22px] font-light leading-[1.2] tracking-[-0.02em]">
                    {part.title}
                  </h3>
                  <Copy items={part.text} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {pairs.length > 0 && <BeforeAfter pairs={pairs} />}

      <Chapters items={after} />

      <section className="egp-dark egp-panel bg-egp-green text-white">
        <div className="mx-auto grid max-w-[1240px] gap-x-10 gap-y-5 md:grid-cols-[minmax(180px,1fr)_3fr] px-[clamp(18px,2.96vw,30px)] py-[clamp(35px,4.48vw,67px)]">
          <div className="flex flex-col items-start gap-5">
            <h2 className="egp-h2 m-0" data-reveal="up">
              Our Mission
            </h2>
            <Link className="egp-btn-light" href={href}>
              {bookLabel}
            </Link>
          </div>
          <div className="text-base leading-[1.7] [&>*:last-child]:mb-0 [&>*]:mb-4 lg:columns-2 lg:gap-x-12">
            <Copy items={mission} />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="egp-wrap egp-section">
          <h2 className="m-0 mb-6 text-[clamp(20px,1.8vw,24px)] font-light tracking-[-0.03em]">
            Related Treatments
          </h2>
          <ul className="m-0 grid list-none gap-2 p-0 md:grid-cols-3 md:gap-3.5">
            {related.map((item, index) => (
              <li key={item.slug} data-reveal="up" data-reveal-delay={index}>
                <Link
                  className="flex h-full flex-col gap-2 rounded-3xl bg-egp-beige-lighter p-5 md:p-7 no-underline transition-[transform,background-color] duration-500 ease-egp hover:-translate-y-1 hover:bg-egp-beige"
                  href={`/services/${item.slug}`}
                >
                  <span className="flex justify-between gap-4 text-[17px] font-medium leading-snug md:text-[19px]">
                    {item.fullName}
                    <span className="whitespace-nowrap">
                      {formatPrice(item.price, item.priceFrom)}
                    </span>
                  </span>
                  <span className="line-clamp-2 text-[15px] leading-[1.5] text-muted md:line-clamp-none md:text-base md:leading-[1.55]">
                    {item.summary}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <TreatmentBar
        href={href}
        label="Book"
        name={treatment.fullName}
        price={price}
      />
    </>
  );
}
