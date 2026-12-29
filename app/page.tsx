import type { Metadata } from "next";

import Image from "next/image";
import Link from "next/link";

import { BeforeAfter } from "@/components/site/BeforeAfter";
import { CategoryGrid } from "@/components/site/CategoryGrid";
import { ConsultationPanel } from "@/components/site/ConsultationPanel";
import { FaqList } from "@/components/site/FaqList";
import { Favourites } from "@/components/site/Favourites";
import { Hero } from "@/components/site/Hero";
import { SentenceFinder } from "@/components/site/SentenceFinder";
import { siteConfig } from "@/config/site";
import { concerns, facts, favourites, welcome } from "@/content/home";
import {
  getFaqs,
  getGalleryPairs,
  getHeroContent,
  getPublicReviews,
} from "@/lib/home-data";
import { canonicalUrl, defaultOgImages } from "@/lib/seo";
import { getAdminProfile } from "@/lib/admin-profile";
import { formatOpeningHours } from "@/lib/opening-hours";
import { supabaseAdmin } from "@/lib/supabase";
import {
  FREE_CONSULTATION_HREF,
  TREATMENT_CATEGORIES,
  formatPrice,
} from "@/lib/treatments";
import { getTreatments } from "@/lib/treatments-server";

export async function generateMetadata(): Promise<Metadata> {
  const ogImages = defaultOgImages(siteConfig.name);

  return {
    title: siteConfig.seo.defaultTitle,
    description: siteConfig.seo.defaultDescription,
    keywords: siteConfig.seo.keywords,
    alternates: {
      canonical: canonicalUrl("/"),
    },
    openGraph: {
      title: siteConfig.name,
      description: siteConfig.description,
      url: canonicalUrl("/"),
      type: "website",
      locale: "en_GB",
      siteName: siteConfig.name,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.name,
      description: siteConfig.description,
      images: [canonicalUrl("/opengraph-image")],
    },
  };
}

export default async function HomePage() {
  const [
    hero,
    treatments,
    reviews,
    pairs,
    faqs,
    profile,
    { data: workingHours },
  ] = await Promise.all([
    getHeroContent(),
    getTreatments(),
    getPublicReviews(),
    getGalleryPairs(),
    getFaqs(),
    getAdminProfile(),
    supabaseAdmin
      .from("working_hours")
      .select("day_of_week, start_time, end_time, is_working_day"),
  ]);
  const hours = formatOpeningHours(workingHours ?? []);
  const bySlug = new Map(treatments.map((item) => [item.slug, item]));

  const finder = concerns.map((concern) => ({
    id: concern.id,
    label: concern.label,
    matches: concern.slugs.flatMap((slug) => {
      const item = bySlug.get(slug);

      if (!item) return [];

      return [
        {
          slug,
          why: item.summary,
          name: item.fullName,
          price: formatPrice(item.price, item.priceFrom),
          time: [
            item.durationLabel,
            item.downtimeLabel && `Downtime: ${item.downtimeLabel}`,
          ]
            .filter(Boolean)
            .join(" · "),
          downtimeDays: item.downtimeDays,
        },
      ];
    }),
  }));

  const favouriteItems = favourites.flatMap((favourite) => {
    const item = bySlug.get(favourite.slug);

    return item
      ? [
          {
            ...favourite,
            text: favourite.text ?? item.summary,
            price: formatPrice(item.price, item.priceFrom),
            duration: item.durationLabel,
            downtime: item.downtimeLabel?.split(",")[0] ?? null,
            results: item.resultsLabel,
          },
        ]
      : [];
  });

  const menu = TREATMENT_CATEGORIES.map((category) => {
    const items = treatments.filter((item) => item.category === category.slug);

    return {
      ...category,
      count: items.length,
      names: items.filter((item) => item.price > 0).map((item) => item.name),
    };
  });

  return (
    <>
      <Hero slides={hero.slides}>
        <p className="egp-rise m-0 text-[15px] font-medium">
          Founded by two sisters • Nurse practitioners
        </p>
        <h1 className="egp-h1 egp-rise m-0">{hero.headline}</h1>
        <p
          className="egp-lead egp-rise m-0 max-w-[30em]"
          style={{ "--i": 1 } as React.CSSProperties}
        >
          {hero.text}
        </p>
        <div
          className="egp-rise flex flex-wrap gap-3"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          <Link className="egp-btn" href={FREE_CONSULTATION_HREF}>
            Book a free consultation
          </Link>
          <Link className="egp-btn-outline" href="/services">
            Our treatments
          </Link>
        </div>
      </Hero>

      <section className="egp-panel z-10 -mt-[clamp(19px,2.52vw,41px)] bg-egp-beige">
        <dl className="egp-wrap my-0 grid grid-cols-2 gap-x-6 gap-y-3 md:gap-y-7 pb-2 pt-[clamp(22px,2.66vw,41px)] md:grid-cols-4">
          {facts.map((fact, index) => (
            <div key={fact.label} data-reveal="up" data-reveal-delay={index}>
              <dt className="text-sm text-muted">{fact.label}</dt>
              <dd className="m-0 mt-1 text-[clamp(17px,1.4vw,20px)] font-light tracking-[-0.03em]">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
        <SentenceFinder concerns={finder} />
      </section>

      <section className="pt-[clamp(0px,3.84vw,61px)]">
        <div className="egp-dark egp-panel overflow-visible bg-egp-green text-white">
          <div className="mx-auto flex max-w-[1240px] flex-wrap gap-x-[clamp(19px,3.2vw,56px)] px-[clamp(16px,2.96vw,30px)]">
            <div
              className="egp-contour -mb-[clamp(0px,2.56vw,41px)] -mt-[clamp(0px,3.84vw,61px)] min-h-[clamp(286px,40vw,576px)] min-w-0 flex-[1_1_400px] max-md:mt-4"
              data-reveal="wipe"
            >
              <Image
                fill
                alt="Eli and Galina outside in London"
                className="egp-drift object-cover object-[50%_60%]"
                quality={90}
                sizes="(min-width: 960px) 45vw, 100vw"
                src="/images/site/sisters.jpg"
              />
            </div>
            <div className="flex min-w-0 flex-[1_1_480px] flex-col items-start justify-center gap-4 md:gap-5 py-[clamp(27px,4.48vw,67px)]">
              <h2 className="egp-h2 m-0" data-reveal="up">
                {welcome.title}
              </h2>
              <p
                className="m-0 max-w-[33em] text-base leading-[1.6] md:leading-[1.7]"
                data-reveal="up"
                data-reveal-delay="1"
              >
                {welcome.lead}
              </p>
              <p
                className="m-0 text-[clamp(17px,1.4vw,20px)] font-light leading-[1.3] tracking-[-0.025em]"
                data-reveal="up"
                data-reveal-delay="2"
              >
                {welcome.statement}
              </p>
              <p
                className="m-0 max-w-[33em] text-base leading-[1.6] md:leading-[1.7]"
                data-reveal="up"
                data-reveal-delay="3"
              >
                {welcome.text}
              </p>
              <Link className="egp-btn-light mt-2" href="/about">
                Read our story
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden" id="services">
        <div className="egp-section">
          <div className="egp-wrap mb-[clamp(19px,2.22vw,33px)] flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:items-end md:gap-x-10">
            <h2 className="egp-h2 m-0" data-reveal="up">
              Clients’ favourites
            </h2>
            <Link className="egp-link" href="/services">
              <span>All treatments</span>
            </Link>
          </div>
          <Favourites items={favouriteItems} />
        </div>
      </section>

      <section className="egp-panel bg-egp-beige-lighter">
        <div className="egp-wrap egp-section">
          <div className="mb-[clamp(19px,2.22vw,33px)] flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 className="egp-h2 m-0" data-reveal="up">
              Our treatments
            </h2>
            <Link className="egp-link" href="/services">
              <span>All treatments</span>
            </Link>
          </div>
          <CategoryGrid categories={menu} />
        </div>
      </section>

      {pairs.length > 0 && (
        <section
          className="scroll-mt-16 pt-[clamp(0px,2.56vw,41px)]"
          id="results"
        >
          <BeforeAfter pairs={pairs} />
        </section>
      )}

      {reviews.length > 0 && (
        <section
          className="egp-panel scroll-mt-16 bg-egp-beige-lighter"
          id="reviews"
        >
          <div className="egp-wrap egp-section">
            <h2 className="egp-h2 m-0 mb-6 md:mb-6" data-reveal="up">
              What our clients say
            </h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-4 md:gap-8">
              {reviews.map((review, index) => (
                <figure
                  key={review.id}
                  className="m-0 rounded-3xl bg-white p-5 md:p-8"
                  data-reveal="up"
                  data-reveal-delay={index}
                >
                  <blockquote className="m-0 text-[clamp(17px,1.4vw,20px)] font-light leading-[1.5] tracking-[-0.015em]">
                    {review.comment}
                  </blockquote>
                  <figcaption className="mt-5 text-[15px] text-muted">
                    {review.customer_name}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="scroll-mt-16" id="faq">
          <div className="egp-wrap egp-section">
            <h2
              className="egp-h2 m-0 mb-[clamp(19px,2.22vw,33px)]"
              data-reveal="up"
            >
              Frequently asked questions
            </h2>
            <FaqList
              initialOpen={null}
              items={faqs.slice(0, 6)}
              more={faqs.slice(6)}
            />
          </div>
        </section>
      )}

      <section className="egp-panel">
        <div className="relative h-[286px] overflow-hidden sm:h-[clamp(480px,38.4vw,576px)]">
          {/* Beside the card only the lower part shows, so it never cuts through the sign. */}
          <div className="absolute inset-x-0 bottom-0 h-full sm:h-[175%] xl:h-full">
            <Image
              fill
              alt="EGP Aesthetics sign on the reception wall"
              className="egp-drift object-cover object-[75%_12%] sm:object-[50%_100%]"
              quality={90}
              sizes="(min-width: 1280px) 100vw, 160vw"
              src="/images/site/sign.jpg"
            />
          </div>
        </div>
        <div
          className="relative mx-[clamp(12px,2.22vw,33px)] -mt-16 md:-mt-24 mb-[clamp(12px,2.22vw,33px)] flex max-w-[560px] flex-col items-start gap-3 md:gap-4 rounded-3xl bg-white p-[clamp(19px,2.22vw,33px)] text-ink sm:absolute sm:bottom-0 sm:right-0 sm:mt-0"
          data-reveal="up"
        >
          <h2 className="egp-h3 m-0">Find us</h2>
          <p className="m-0 text-base font-medium leading-[1.5]">
            {profile?.company_address || siteConfig.contact.address.full}
          </p>
          <p className="m-0 text-base leading-[1.65]">
            We’re conveniently located between Clapham and Battersea, with
            excellent transport links.
          </p>
          {hours.length > 0 && (
            <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-[15px]">
              {hours.map((line) => (
                <div key={line.label} className="contents">
                  <dt className="text-muted">{line.label}</dt>
                  <dd className="m-0">{line.hours}</dd>
                </div>
              ))}
            </dl>
          )}
          <Link className="egp-btn-green mt-1" href="/find-us">
            Find us
          </Link>
        </div>
      </section>

      <ConsultationPanel />
    </>
  );
}
