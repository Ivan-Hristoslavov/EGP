"use client";

import type { OpeningHoursLine } from "@/lib/opening-hours";

import Image from "next/image";
import Link from "next/link";

import { siteConfig } from "@/config/site";
import { useSiteData } from "@/contexts/SiteDataContext";
import { useSocialLinks } from "@/hooks/useSocialLinks";

const explore = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Treatments" },
  { href: "/conditions", label: "Conditions" },
  { href: "/about", label: "About Us" },
  { href: "/reviews", label: "Reviews" },
  { href: "/blog", label: "Blog" },
];

const legal = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/gdpr", label: "GDPR" },
];

export function SiteFooter({
  hours,
  pressEnabled,
}: {
  hours: OpeningHoursLine[];
  pressEnabled: boolean;
}) {
  const { contactInfo } = useSiteData();
  const { socialLinks } = useSocialLinks();
  const social = [
    ["Instagram", socialLinks.instagram],
    ["Facebook", socialLinks.facebook],
    ["TikTok", socialLinks.tiktok],
    ["YouTube", socialLinks.youtube],
  ].filter((item) => item[1]);
  const link =
    "block py-2 leading-6 text-white no-underline underline-offset-4 hover:underline md:py-1";
  const heading = "m-0 mb-2 text-[15px] font-semibold md:mb-3";
  const pages = pressEnabled
    ? [...explore, { href: "/press", label: "Awards and press" }]
    : explore;

  return (
    <footer className="egp-dark egp-panel mb-[clamp(8px,1.1vw,18px)] mt-[clamp(8px,1.1vw,18px)] bg-egp-green-darker pb-20 text-white md:pb-0">
      <div className="egp-wrap pb-6 pt-9 md:pb-8 md:pt-14">
        <div className="grid gap-x-10 gap-y-8 text-[15px] leading-[1.7] sm:grid-cols-2 lg:grid-cols-[1.35fr_0.9fr_1.15fr_1.1fr]">
          <div className="flex flex-col items-start gap-3">
            <Link href="/">
              <Image
                alt="EGP Aesthetics London, home"
                className="h-8 w-[226px] object-contain object-left"
                height={64}
                src="/images/site/logo-white.png"
                width={452}
              />
            </Link>
            <p className="m-0 max-w-[24em] text-[#D5D8D2]">
              Nurse-led, non-surgical aesthetics in London SW8.
            </p>
            {social.length > 0 && (
              <ul
                aria-label="Social media"
                className="m-0 flex list-none flex-wrap gap-x-5 p-0"
              >
                {social.map(([label, href]) => (
                  <li key={label}>
                    <a
                      className={link}
                      href={href}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <nav aria-labelledby="footer-explore">
            <h2 className={heading} id="footer-explore">
              Explore
            </h2>
            <ul className="m-0 list-none columns-2 gap-6 p-0 lg:columns-1">
              {pages.map((item) => (
                <li key={item.href} className="break-inside-avoid">
                  <Link className={link} href={item.href}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className={heading}>Visit us</h2>
            <address className="not-italic">
              <p className="m-0 max-w-[16em] py-1">{contactInfo.address}</p>
              <a
                className={link}
                href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}
              >
                {contactInfo.phone}
              </a>
              <a
                className={`${link} break-words`}
                href={`mailto:${contactInfo.email}`}
              >
                {contactInfo.email}
              </a>
            </address>
            <Link className={link} href="/find-us">
              Find Us
            </Link>
          </div>
          {hours.length > 0 && (
            <div>
              <h2 className={heading}>Opening hours</h2>
              <dl className="m-0 grid grid-cols-[auto_1fr] content-start gap-x-6 gap-y-1 text-[#D5D8D2]">
                {hours.map((line) => (
                  <div key={line.label} className="contents">
                    <dt>{line.label}</dt>
                    <dd className="m-0 whitespace-nowrap">{line.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-12 gap-y-4 rounded-3xl bg-egp-green p-5 md:mt-10 md:px-7">
          <div className="max-w-[44em]">
            <h2 className="m-0 text-lg font-medium">{siteConfig.club.name}</h2>
            <p className="m-0 mt-1 text-[15px] leading-[1.6] text-[#D5D8D2]">
              Our mailing list for skincare insights, guidance on regenerative
              treatments and early invitations to offers. Subscribers hear about
              promotions first.
            </p>
          </div>
          <a
            className="egp-btn-light"
            href={siteConfig.club.subscribeUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            Join the mailing list
          </a>
        </div>
        <div className="mt-7 flex flex-wrap items-start justify-between gap-x-12 gap-y-4 text-[13px] leading-relaxed text-[#C4C9C1]">
          <p className="m-0 max-w-[60em]">
            © {new Date().getFullYear()} EGP Aesthetics London. All rights
            reserved. Information on this site is educational and not a
            substitute for professional medical advice. A consultation is
            required before treatment.
          </p>
          <nav aria-label="Legal" className="flex gap-5">
            {legal.map((item) => (
              <Link
                key={item.href}
                className="-my-3 py-3 text-[#C4C9C1] underline-offset-4 hover:underline md:my-0 md:py-0"
                href={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
