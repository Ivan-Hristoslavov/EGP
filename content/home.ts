/**
 * Home page wording. It started from the clinic's prototype and documents and
 * was edited on 30 December 2026 after the clinic's review: fewer repeats of
 * "bespoke", "luxury" and "experience". Prices come from the live menu.
 */

export const announcement =
  "Your first discovery consultation is free. Book yours";

export const facts = [
  { label: "Practice", value: "Nurse-led" },
  { label: "Method", value: "Non-surgical" },
  { label: "Location", value: "London SW8" },
  { label: "Rating", value: "5.0 ★" },
];

/** What the clinic stands for, in sentences from its own About page. */
export const science = {
  title: "Regenerative science and advanced technology",
  text: [
    "We select our products, lasers and clinical technologies for the research supporting them, their performance and their relevance to our patients.",
    "Every treatment we introduce must serve a clear purpose. We consider both its potential benefits and its limitations.",
  ],
  points: [
    {
      title: "Medical expertise",
      text: "More than two decades of hands-on medical experience, with a refined aesthetic eye and a holistic understanding of health.",
    },
    {
      title: "Skin longevity",
      text: "We plan your care over time, looking beyond an individual appointment to your longer-term goals.",
    },
    {
      title: "Natural results",
      text: "We believe in enhancing your individual beauty rather than altering who you are.",
    },
    {
      title: "Personalised care",
      text: "We listen carefully, welcome your questions and give you time to consider your options.",
    },
  ],
};

export const welcome = {
  title: "A family-run clinic",
  lead: "EGP Aesthetics was founded by sisters Eli and Galina, both advanced Aesthetic Nurses. We offer innovative non-surgical treatments for the face and body, in a space where you can relax and take your time.",
  statement:
    "We will never recommend a treatment unless we believe it is right for you.",
  text: "The clinic has grown through word-of-mouth referrals and patient recommendations. We value the trust behind every one of them.",
};

/** What a visitor can pick in the finder, in the clinic's own groupings. */
export const concerns: Array<{ id: string; label: string; slugs: string[] }> = [
  {
    id: "under-eye",
    label: "under-eye",
    slugs: [
      "3-step-under-eye-signature-treatment",
      "nctf-under-eye-skin-booster",
      "jalupro-young-eye",
    ],
  },
  {
    id: "expression-lines",
    label: "expression lines",
    slugs: [
      "custom-anti-wrinkle-injections",
      "baby-botox",
      "anti-wrinkle-one-area",
    ],
  },
  {
    id: "skin-quality",
    label: "skin quality",
    slugs: ["profhilo", "skin-boosters", "deep-hydra-detox-facial"],
  },
  {
    id: "lift-contour",
    label: "lift & contour",
    slugs: ["5-point-facelift", "jawline-filler", "cheek-mid-face-filler"],
  },
  {
    id: "regeneration",
    label: "regeneration",
    slugs: ["prp-face", "exosomes-face", "polynucleotides-face"],
  },
  {
    id: "pigmentation",
    label: "pigmentation",
    slugs: ["picosure-face", "picosure-carbon-peel", "medical-skin-peels"],
  },
  {
    id: "lips",
    label: "lips",
    slugs: ["lip-enhancement", "lip-hydration", "lip-flip"],
  },
  {
    id: "body",
    label: "body",
    slugs: [
      "rf-ultrasound-tightening",
      "coolsculpting",
      "ultrasound-mesotherapy-combined",
    ],
  },
];

/** Without a `text`, a card shows the first sentence of its treatment page. */
export const favourites: Array<{
  slug: string;
  tag: string;
  name: string;
  text?: string;
}> = [
  {
    slug: "prp-face",
    tag: "Regeneration",
    name: "PRP/PRF Plasma Facial",
  },
  {
    slug: "exosomes-face",
    tag: "Regeneration",
    name: "Exosomes Therapy",
  },
  {
    slug: "3-step-under-eye-signature-treatment",
    tag: "Under-eye",
    name: "Three-Step Signature Under-Eye Treatment",
  },
  {
    slug: "custom-anti-wrinkle-injections",
    tag: "Expression lines",
    name: "Custom Anti-Wrinkle Injections",
  },
  {
    slug: "5-point-facelift",
    tag: "Lift & contour",
    name: "5-Point Non-Surgical Facelift",
    text: "Whether you are looking to restore facial volume, improve facial features or refine contour, our approach focuses on balanced, harmonious results.",
  },
  {
    slug: "profhilo",
    tag: "Skin quality",
    name: "Profhilo Skin Booster",
    text: "A small number of targeted injections allow the formula to spread evenly under the skin for deep, lasting hydration. Ideal for those seeking a radiant, natural glow.",
  },
  {
    slug: "sculptra-face",
    tag: "Collagen",
    name: "Sculptra Collagen Biostimulator",
  },
];

/** Closes every treatment page, in place of the full mission text. */
export const approach =
  "We believe in doing less, and doing it exceptionally well. Every recommendation is guided by your individual needs.";
