import index from "@/content/treatments.json";

/**
 * The clinic's treatment menu. Names, copy and ordering come from the clinic's
 * documents (`content/`); price and availability come from the database.
 */
export type TreatmentCategory =
  | "face"
  | "anti-wrinkle"
  | "fillers"
  | "picosure"
  | "laser-hair-removal"
  | "hair-loss"
  | "body";

/**
 * Medical content here is the clinic's own. Do not add facts, prices or
 * promises to it; ask the clinic when something is missing.
 */
export interface TreatmentEntry {
  slug: string;
  name: string;
  /** Name that still makes sense away from its category ("1 Area"). */
  fullName: string;
  category: TreatmentCategory;
  price: number;
  priceFrom: boolean;
  /** "At a Glance" values, as written by the clinic. */
  priceLabel: string | null;
  duration: number;
  durationLabel: string;
  downtimeDays: number;
  downtimeLabel: string | null;
  resultsLabel: string | null;
  resultLabel: string | null;
  consultation: string | null;
  summary: string;
  keywords: string[];
  related: string[];
}

export interface CopyPart {
  title: string;
  /** Paragraphs; a leading "- " marks a list item. */
  text: string[];
}

export interface TreatmentCopy {
  subtitle: string | null;
  intro: string[];
  /** The steps or points a treatment is named after, explained early on. */
  highlight?: {
    title: string;
    text: string[];
    /** True when the parts follow one another. */
    numbered: boolean;
    parts: CopyPart[];
    note: string[];
  };
  benefitsLead: string[];
  benefits: string[];
  benefitsNote: string[];
  sections: Array<CopyPart & { parts?: CopyPart[] }>;
}

/** An entry as shown to visitors, with whatever the database knows applied. */
export interface Treatment extends TreatmentEntry {
  originalPrice: number | null;
  discountPercentage: number | null;
  /** True when the treatment can be picked in the online booking flow. */
  bookable: boolean;
}

export const TREATMENT_CATEGORIES: ReadonlyArray<{
  slug: TreatmentCategory;
  name: string;
  note?: string;
}> = [
  { slug: "face", name: "Face" },
  {
    slug: "anti-wrinkle",
    name: "Anti-Wrinkle Injections",
    note: "Including Consultation",
  },
  { slug: "fillers", name: "Fillers" },
  { slug: "picosure", name: "Pico Sure Laser" },
  { slug: "laser-hair-removal", name: "Laser Hair Removal" },
  { slug: "hair-loss", name: "Hair Loss Treatment" },
  { slug: "body", name: "Body" },
];

/**
 * Older database services that the current menu replaces. Their pages still
 * open from existing links, but they are no longer listed.
 */
export const RETIRED_SERVICE_SLUGS: ReadonlyArray<string> = [
  "laser-hair-removal",
  "lip-fillers",
  "chemical-peel",
  "brow-lift",
  "dermal-fillers-nasolabial",
  "microneedling",
  "eye-wrinkles",
  "forehead-lines",
  "glabella-lines",
  "barcode-lips",
  "bunny-lines",
  "lip-lines",
  "full-face-balancing",
];

/**
 * One treatment sold by the number of areas. These are booking options of each
 * other, so they never appear under "Related treatments".
 */
export const ANTI_WRINKLE_AREA_SLUGS: ReadonlyArray<string> = [
  "anti-wrinkle-one-area",
  "anti-wrinkle-two-areas",
  "anti-wrinkle-injections",
];

export const FREE_CONSULTATION_SLUG = "free-discovery-consultation";
export const FREE_CONSULTATION_HREF = `/book?service=${FREE_CONSULTATION_SLUG}`;

export const treatmentEntries = index as TreatmentEntry[];

export function getTreatmentEntry(slug: string): TreatmentEntry | undefined {
  return treatmentEntries.find((entry) => entry.slug === slug);
}

export function categoryName(slug: string): string {
  return TREATMENT_CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
}

export function formatPrice(price: number, from = false): string {
  if (price === 0) return "Free";
  const amount = `£${price.toLocaleString("en-GB", {
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
  })}`;

  return from ? `From ${amount}` : amount;
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} minutes`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const label = `${hours} ${hours === 1 ? "hour" : "hours"}`;

  return rest ? `${label} ${rest} min` : label;
}

/** Where the booking button of a treatment leads. */
export function bookingHref(treatment: {
  slug: string;
  bookable: boolean;
}): string {
  return treatment.bookable
    ? `/book?service=${treatment.slug}`
    : FREE_CONSULTATION_HREF;
}

/** The subset of a database service this module needs. */
export interface ServiceRow {
  slug: string;
  name: string;
  description: string | null;
  price: number;
  discounted_price: number | null;
  discount_percentage: number | null;
  duration: number;
  downtime_days: number | null;
  category: { slug: string };
  main_tab: { slug: string };
}

export function serviceCategory(slug: string): TreatmentCategory {
  switch (slug) {
    case "anti-wrinkle":
    case "fillers":
    case "body":
      return slug;
    case "lips":
      return "fillers";
    case "hair":
      return "hair-loss";
    default:
      return "face";
  }
}

/**
 * Combine the menu with the active database services.
 * The price shown is always the price the booking flow will charge, so a
 * database price wins over the one in the documents.
 */
export function mergeTreatments(services: ServiceRow[]): Treatment[] {
  const live = new Map(services.map((service) => [service.slug, service]));

  const withLive = (entry: TreatmentEntry): Treatment => {
    const row = live.get(entry.slug);

    if (!row) {
      return {
        ...entry,
        originalPrice: null,
        discountPercentage: null,
        bookable: false,
      };
    }

    const discounted =
      row.discounted_price != null && row.discounted_price < row.price;

    return {
      ...entry,
      price: discounted ? row.discounted_price! : row.price,
      priceFrom: false,
      // The clinic's price wording only holds while the price is the same.
      priceLabel:
        !discounted && row.price === entry.price ? entry.priceLabel : null,
      originalPrice: discounted ? row.price : null,
      discountPercentage: discounted ? row.discount_percentage : null,
      bookable: true,
    };
  };

  const known = treatmentEntries.map(withLive);
  const slugs = new Set(treatmentEntries.map((entry) => entry.slug));

  // Anything new the clinic adds in the admin panel still appears on the site.
  const added = services
    .filter(
      (row) =>
        row.main_tab.slug !== "by-condition" &&
        !slugs.has(row.slug) &&
        !RETIRED_SERVICE_SLUGS.includes(row.slug),
    )
    .map((row) =>
      withLive({
        slug: row.slug,
        name: row.name,
        fullName: row.name,
        category: serviceCategory(row.category.slug),
        price: row.price,
        priceFrom: false,
        priceLabel: null,
        duration: row.duration,
        durationLabel: formatMinutes(row.duration),
        downtimeDays: row.downtime_days ?? 0,
        downtimeLabel: row.downtime_days
          ? `${row.downtime_days} ${row.downtime_days === 1 ? "day" : "days"}`
          : null,
        resultsLabel: null,
        resultLabel: null,
        consultation: null,
        summary: (row.description ?? "").replace(/\s+/g, " ").trim(),
        keywords: [],
        related: [],
      }),
    );

  return [...known, ...added];
}
