"use client";

import type { OpeningHoursLine } from "@/lib/opening-hours";

import Image from "next/image";
import Link from "next/link";

import { useSiteData } from "@/contexts/SiteDataContext";
import { useSocialLinks } from "@/hooks/useSocialLinks";

const columns = [
  [
    { href: "/services", label: "Treatments" },
    { href: "/about", label: "About Us" },
    { href: "/blog", label: "Blog" },
  ],
  [
    { href: "/find-us", label: "Find Us" },
    { href: "/book", label: "Book an Appointment" },
    { href: "/conditions", label: "Conditions" },
    { href: "/reviews", label: "Reviews" },
  ],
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
    "block py-2.5 leading-6 md:py-[7px] text-white no-underline underline-offset-4 hover:underline";

  return (
    <footer className="egp-dark egp-panel mb-[clamp(8px,1.1vw,18px)] mt-[clamp(8px,1.1vw,18px)] bg-egp-green-darker pb-20 text-white md:pb-0">
      <div className="egp-wrap pb-6 pt-9 md:pb-9 md:pt-[72px]">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-6 md:gap-8 text-[15px] leading-[1.7]">
          <div className="flex flex-col gap-3 md:gap-[18px]">
            <Image
              alt="EGP Aesthetics London"
              className="h-8 w-[226px] object-contain"
              height={64}
              src="/images/site/logo-white.png"
              width={452}
            />
            <p className="m-0 text-[#D5D8D2]">
              Non-invasive aesthetics, medically led.
            </p>
            <ul className="m-0 flex list-none flex-wrap gap-x-5 p-0">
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
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-6">
            {columns.map((items, index) => (
              <div key={items[0].href}>
                {items.map((item) => (
                  <Link key={item.href} className={link} href={item.href}>
                    {item.label}
                  </Link>
                ))}
                {index === 1 && pressEnabled && (
                  <Link className={link} href="/press">
                    Awards and press
                  </Link>
                )}
              </div>
            ))}
          </nav>
          <address className="flex flex-col gap-3.5 not-italic">
            <p className="m-0 max-w-[16em]">{contactInfo.address}</p>
            <p className="m-0">
              <a
                className="text-white underline underline-offset-4"
                href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}
              >
                {contactInfo.phone}
              </a>
              <br />
              <a
                className="break-words text-white underline underline-offset-4"
                href={`mailto:${contactInfo.email}`}
              >
                {contactInfo.email}
              </a>
            </p>
          </address>
          {hours.length > 0 && (
            <dl className="m-0 grid grid-cols-[auto_1fr] content-start gap-x-6 gap-y-0.5 text-[#D5D8D2]">
              {hours.map((line) => (
                <div key={line.label} className="contents">
                  <dt>{line.label}</dt>
                  <dd className="m-0 whitespace-nowrap">{line.hours}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className="mt-7 md:mt-7 flex flex-wrap items-start justify-between gap-x-12 gap-y-4 border-t border-brand-600 pt-6 text-[13px] leading-relaxed text-[#C4C9C1]">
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
