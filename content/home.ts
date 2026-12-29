/**
 * Home page wording, word for word from the clinic's prototype and treatment
 * documents. Nothing here is rephrased; prices come from the live menu.
 */

export const announcement =
  "Your first discovery consultation is free - Book yours";

export const facts = [
  { label: "Practice", value: "Nurse-led" },
  { label: "Method", value: "Non-surgical" },
  { label: "Location", value: "London SW8" },
  { label: "Rating", value: "5.0 ★" },
];

export const welcome = {
  eyebrow: "About us",
  title: "Welcome",
  lead: "Welcome to EGP Aesthetics, a family-run clinic founded by sisters Eli and Galina, both advanced Aesthetic Nurses. We bring together a luxurious and personal experience with innovative non-surgical treatments for the face and body for a bespoke approach to natural-looking rejuvenation.",
  statement: "At EGP Aesthetics, experience is everything.",
  text: "As a luxury wellbeing and clinic space, we combine the latest scientific innovations with advanced insights to ensure every treatment allows you to completely relax and regenerate.",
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

/**
 * `text` is the prototype's. Two cards are cut off in the screenshots we
 * received (Custom Anti-Wrinkle, Sculptra): they use the first sentence of
 * their treatment document until the clinic sends the full line.
 */
export const favourites: Array<{
  slug: string;
  tag: string;
  name: string;
  text?: string;
}> = [
  {
    slug: "prp-face",
    tag: "Regeneration",
    name: "PRP/PRF Stem Cells Rejuvenation",
    text: "The go-to solution for transforming dull, wrinkled and sagging skin into a firmer, smoother, visibly younger-looking complexion.",
  },
  {
    slug: "exosomes-face",
    tag: "Regeneration",
    name: "Exosomes Therapy",
    text: "The pinnacle of skin rejuvenation. Exosome therapy is scientifically proven to reverse the visible signs of skin ageing and reveal a noticeably more youthful, smoother and firmer complexion.",
  },
  {
    slug: "3-step-under-eye-signature-treatment",
    tag: "Under-eye",
    name: "Three-Step Signature Under Eye Treatment",
    text: "A custom-made solution for immediate brightening, deep fine-line correction, structural tightening, or a combination of everything.",
  },
  {
    slug: "custom-anti-wrinkle-injections",
    tag: "Expression lines",
    name: "Custom Anti-Wrinkle Injections",
  },
  {
    slug: "5-point-facelift",
    tag: "Lift & contour",
    name: "5 Points Non-Surgical Face Lift",
    text: "Whether you are looking to restore facial volume, improve facial features or refine contour, our bespoke approach focuses on balanced, harmonious results.",
  },
  {
    slug: "profhilo",
    tag: "Skin quality",
    name: "Profhilo Skin Booster",
    text: "The treatment involves targeted, minimal injections that allow the formula to spread evenly under the skin for deep, lasting hydration. Ideal for those seeking a radiant, natural glow.",
  },
  {
    slug: "sculptra-face",
    tag: "Collagen",
    name: "Sculptra Collagen Biostimulator",
  },
];

/** "Our Mission", which closes every treatment document. */
export const mission = [
  "At EGP, true luxury begins with feeling understood. We take the time to know you, drawing on our expertise to ensure every treatment is thoughtfully considered and entirely personal.",
  "We believe in doing less exceptionally well, with every recommendation guided by your individual needs. Our mission is to redefine wellness by focusing on healthy skin, subtle enhancements and the quiet confidence of looking entirely like yourself.",
  "Every detail of your experience is crafted to ensure you feel heard, cared for and discreetly looked after, creating a space where you can truly unwind, renew and rediscover your best self.",
];
