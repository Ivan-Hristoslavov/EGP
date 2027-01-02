import "server-only";

import {
  faqCategories,
  faqRewrites,
  generalFaqs,
  treatmentFaqs,
} from "@/content/faq";
import { editedSinceRedesign } from "@/lib/cms-freshness";
import {
  defaultHero,
  heroPositions,
  type HeroContent,
} from "@/lib/hero-defaults";
import { isGenuineReview, PUBLIC_REVIEW_COLUMNS } from "@/lib/public-reviews";
import { supabaseAdmin } from "@/lib/supabase";

export async function getHeroContent(): Promise<HeroContent> {
  const { data } = await supabaseAdmin
    .from("hero_section")
    .select(
      "main_headline, sub_headline, image_1_url, image_2_url, image_3_url, image_1_position, image_2_position, image_3_position, updated_at",
    )
    .order("created_at", { ascending: true })
    .limit(1);
  const row = data?.[0];

  if (!row || !editedSinceRedesign(row)) return defaultHero;
  const photos = [
    [row.image_1_url, row.image_1_position],
    [row.image_2_url, row.image_2_position],
    [row.image_3_url, row.image_3_position],
  ];

  return {
    headline: row.main_headline || defaultHero.headline,
    text: row.sub_headline || defaultHero.text,
    slides: defaultHero.slides.map((slide, index) => {
      const [image, position] = photos[index];

      return image
        ? {
            image,
            position: heroPositions[position] ?? heroPositions["object-center"],
            alt: "EGP Aesthetics London",
          }
        : slide;
    }),
  };
}

export interface PublicReview {
  id: string;
  customer_name: string;
  comment: string;
}

/** Approved reviews in the client's own words, featured ones first. */
export async function getPublicReviews(limit = 3): Promise<PublicReview[]> {
  const { data } = await supabaseAdmin
    .from("reviews")
    .select(`${PUBLIC_REVIEW_COLUMNS}, customer_email`)
    .eq("is_approved", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  return (data ?? [])
    .filter(isGenuineReview)
    .slice(0, limit)
    .map(({ id, customer_name, comment }) => ({ id, customer_name, comment }));
}

export interface GalleryPair {
  id: string;
  title: string;
  before: string;
  after: string;
  /** Both photographs share one framing, so they can be wiped over each other. */
  aligned?: boolean;
}

const lipResult: GalleryPair = {
  id: "lips",
  title: "Natural Lip Enhancement",
  before: "/images/site/lip-before.jpg",
  after: "/images/site/lip-after.jpg",
  aligned: true,
};

/**
 * Photographs the clinic's documents place on a treatment page, by gallery
 * title. Used while the admin has none linked to that treatment.
 */
const documentPhotos: Record<string, string> = {
  "lip-enhancement": "Natural Lip Enhancement",
  "5-point-facelift": "Facial Rebalancing and Under-Eye Restoration",
};

/** Results for the home page, or only those of one treatment. */
export async function getGalleryPairs(
  limit = 6,
  service?: { id: string; slug: string },
): Promise<GalleryPair[]> {
  const { data } = await supabaseAdmin
    .from("gallery")
    .select(
      "id, title, before_image_url, after_image_url, is_featured, service_id",
    )
    .eq("is_active", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  let rows = data ?? [];

  if (service) {
    const linked = rows.filter((item) => item.service_id === service.id);

    rows = linked.length
      ? linked
      : rows.filter((item) => item.title === documentPhotos[service.slug]);
  }

  const items = rows
    .filter((item) => item.before_image_url && item.after_image_url)
    .map((item) => ({
      id: item.id,
      title: item.title,
      before: item.before_image_url.replace("/public/gallery/", "/public/egp/"),
      after: item.after_image_url.replace("/public/gallery/", "/public/egp/"),
    }));

  // One example per result; the clinic's matched lip photographs lead.
  return [...(service ? [] : [lipResult]), ...items]
    .filter(
      (item, index, all) =>
        all.findIndex((other) => other.title === item.title) === index,
    )
    .slice(0, limit);
}

export interface FaqEntry {
  question: string;
  answer: string;
}

/** Active questions, all of them or those of one database category. */
export async function getFaqs(category?: string): Promise<FaqEntry[]> {
  const { data } = await supabaseAdmin
    .from("faq")
    .select("question, answer, category, updated_at")
    .eq("is_active", true)
    .order("order", { ascending: true });

  return (data ?? [])
    .filter((row) => !category || row.category === category)
    .map((row) =>
      editedSinceRedesign(row)
        ? { question: row.question, answer: row.answer }
        : (faqRewrites[row.question] ?? {
            question: row.question,
            answer: row.answer,
          }),
    );
}

/** Questions about one treatment first, then the ones that suit any of them. */
export async function getTreatmentFaqs(slug: string): Promise<FaqEntry[]> {
  const category = faqCategories[slug];

  return [
    ...(treatmentFaqs[slug] ?? []),
    ...(category ? await getFaqs(category) : []),
    ...generalFaqs,
  ];
}
