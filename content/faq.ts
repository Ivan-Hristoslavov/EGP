import type { FaqEntry } from "@/lib/home-data";

/**
 * The questions in the database date from the previous site. Until somebody
 * edits one in the admin panel, it is shown with this calmer wording: same
 * facts, without em dashes or promises of "dramatic" results. Keyed by the
 * question as stored.
 */
export const faqRewrites: Record<string, FaqEntry> = {
  "What makes PRP at EGP Aesthetics London different?": {
    question: "What makes PRP at EGP Aesthetics different?",
    answer:
      "We plan PRP around you rather than offering one standard skin refresh. Before treatment, we assess your skin quality, structural balance and long-term goals.\n\nWe then take a small blood sample, process it to isolate your platelet-rich plasma and apply it using techniques suited to your needs.",
  },
  "Is PRP suitable for clients who want dramatic change?": {
    question: "What kind of change can I expect from PRP?",
    answer:
      "PRP works progressively. The aim is better skin quality, firmness and vitality, with long-term collagen support, particularly when you complete the recommended course.\n\nResults vary from person to person. We will explain what is realistic for you at your consultation.",
  },
  'What does "autologous" mean?': {
    question: "What does “autologous” mean?",
    answer:
      "Autologous means derived from your own body. At our clinic, exosomes are prepared from a sample of your own blood, so the treatment uses your own biological material.",
  },
  "Why do we use an autologous approach?": {
    question: "Why do you use an autologous approach?",
    answer:
      "Because it is personal to you. The preparation comes from your own blood, without synthetic or donor-derived materials. It also fits our safety-first philosophy and our interest in supporting your skin over the long term.",
  },
  "Can autologous exosomes create dramatic results?": {
    question: "What does exosome therapy aim to improve?",
    answer:
      "The aim is healthier-looking skin with better texture, firmness and vitality, as part of a wider regenerative plan. The extent and longevity of improvement depend on your skin, treatment plan and individual response.",
  },
  "Is your under-eye treatment designed for real change?": {
    question: "Which concerns does the Three-Step under-eye treatment address?",
    answer:
      "It is designed for a dark or pigmented appearance, fine lines and crepey texture, puffiness and visible fatigue, and hollowing linked to skin quality.\n\nWe will confirm at your consultation whether all three steps are suitable for you.",
  },
  "What results do clients typically experience from under-eye treatment?": {
    question: "What do clients notice after under-eye treatment?",
    answer:
      "Clients often tell us that their under-eyes look brighter, smoother and less puffy, and that they look more rested. Results vary according to the concerns being treated and your individual response.",
  },
  "Is Snatch Jawline just a jawline filler?": {
    question: "Is Snatch Jawline a jawline filler?",
    answer:
      "No. Snatch Jawline is primarily a PB Serum three-enzyme protocol designed to refine lower face tissue and improve jawline definition. In selected cases, small amounts of filler may be used as structural support.",
  },
  "Can this approach create visible jawline definition?": {
    question: "What does Snatch Jawline aim to improve?",
    answer:
      "The aim is a cleaner jawline outline, better lower face definition, less heaviness and a more sculpted profile, without an overfilled look.",
  },
  "Do you provide aftercare and home protocols for Snatch Jawline?": {
    question: "Do you provide aftercare for Snatch Jawline?",
    answer:
      "Yes. We give you personalised guidance to follow at home. It is simple and realistic, and designed to complement your treatment in the clinic.",
  },
};

/** Which database questions belong on which treatment page. */
export const faqCategories: Record<string, string> = {
  "prp-face": "prp",
  "exosomes-face": "autologous-exosomes",
  "3-step-under-eye-signature-treatment": "under-eye",
};

const prpOrPrf: FaqEntry = {
  question: "What is the difference between PRP and PRF?",
  answer:
    "PRP stands for platelet-rich plasma, a preparation rich in platelets and the growth factors they release to support repair. PRF stands for platelet-rich fibrin, a related preparation that incorporates a fibrin network, a protein structure involved in healing.",
};

const areas: FaqEntry[] = [
  {
    question: "What counts as one area?",
    answer:
      "An area is a region being treated, such as the forehead, the frown lines between the eyebrows or the crow’s feet around the eyes.",
  },
  {
    question: "What if I am not sure how many areas to book?",
    answer:
      "Choose the option closest to what you have in mind. We will confirm your plan at your included consultation, and explain any recommended changes and associated costs before treatment proceeds.",
  },
  {
    question: "Who prescribes the treatment?",
    answer:
      "Treatment only goes ahead where it is clinically appropriate and prescribed by a qualified prescriber.",
  },
];

const profhilo: FaqEntry[] = [
  {
    question: "Is Profhilo a filler?",
    answer:
      "Profhilo does not add volume or reshape your features. It uses stabilised hyaluronic acid to hydrate the skin and improve its firmness and elasticity.",
  },
];

/**
 * Questions for a single treatment. Every answer restates something the
 * clinic's own treatment documents say; nothing medical is added here.
 */
export const treatmentFaqs: Record<string, FaqEntry[]> = {
  "prp-face": [prpOrPrf],
  "prp-under-eye": [prpOrPrf],
  "3-step-under-eye-signature-treatment": [
    {
      question: "Is this a filler treatment?",
      answer:
        "Only in part. The second step uses hyaluronic acid to restore volume and soften the appearance of hollows. The first and third steps focus on the quality and brightness of the skin.",
    },
  ],
  "5-point-facelift": [
    {
      question: "How does it differ from cheek filler?",
      answer:
        "Cheek filler restores volume and definition in one area. For the 5-point approach, we assess your whole face, at rest and in movement, and place filler at five key points on each side to balance your features.",
    },
    {
      question: "Does it replace a surgical facelift?",
      answer:
        "No. This treatment does not produce the same result as a surgical facelift. The degree of change depends on your starting anatomy and treatment plan.",
    },
    {
      question: "Can the filler be dissolved?",
      answer:
        "Our chosen formulations are based on hyaluronic acid. We also offer a filler dissolving treatment, designed to break down unwanted hyaluronic acid fillers.",
    },
  ],
  "anti-wrinkle-one-area": areas,
  "anti-wrinkle-two-areas": areas,
  "anti-wrinkle-injections": areas,
  "custom-anti-wrinkle-injections": areas,
  "baby-botox": [
    {
      question:
        "How is Baby Botox different from a one-, two- or three-area treatment?",
      answer:
        "Baby Botox uses smaller doses across the upper face, for a lighter approach to softening fine lines.",
    },
    areas[2],
  ],
  "sculptra-face": [
    {
      question: "How is Sculptra different from dermal filler?",
      answer:
        "Traditional dermal fillers provide immediate volume. Sculptra works progressively, stimulating the processes responsible for rebuilding collagen over the coming weeks and months.",
    },
  ],
  profhilo,
  "profhilo-two-sessions": profhilo,
};

/** Asked about any treatment. Also taken from the clinic's own texts. */
export const generalFaqs: FaqEntry[] = [
  {
    question: "How will I know whether this treatment is right for me?",
    answer:
      "We assess your needs, review your medical history and talk through the benefits, limitations and risks before you decide. We will never recommend a treatment unless we believe it is right for you.",
  },
  {
    question: "Can I speak to someone before I book?",
    answer:
      "Yes. Our discovery consultation is free, lasts 15 minutes and can be by video or face to face. There is no obligation to book.",
  },
  {
    question: "Who will look after me?",
    answer:
      "EGP Aesthetics was founded by sisters Eli and Galina, both advanced Aesthetic Nurses. You can choose your practitioner when you book.",
  },
];
