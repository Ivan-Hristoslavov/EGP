export interface HeroSlide {
  image: string;
  position: string;
  alt: string;
}

export interface HeroContent {
  headline: string;
  text: string;
  slides: HeroSlide[];
}

/** The clinic's headline and photographs, shown until the hero is edited. */
export const defaultHero: HeroContent = {
  headline: "Bespoke medical aesthetics and skin longevity clinic",
  text: "Regenerative science, advanced technology and nurse-led medical expertise, brought together in a plan that is personal to you and keeps results natural.",
  slides: [
    {
      image: "/images/site/duo.jpg",
      position: "50% 0",
      alt: "Galina and Eli Pavlova, founders of EGP Aesthetics",
    },
    {
      image: "/images/site/sign.jpg",
      position: "75% 30%",
      alt: "EGP Aesthetics sign on the reception wall",
    },
    {
      image: "/images/site/room.jpg",
      position: "50% 60%",
      alt: "Treatment room at the clinic",
    },
  ],
};

/** The database keeps Tailwind names for the part of the photo to keep in view. */
export const heroPositions: Record<string, string> = {
  "object-top": "50% 0",
  "object-center": "50% 50%",
  "object-bottom": "50% 100%",
};
