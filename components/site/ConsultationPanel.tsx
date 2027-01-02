"use client";

import Link from "next/link";

import { useSiteData } from "@/contexts/SiteDataContext";
import { FREE_CONSULTATION_HREF } from "@/lib/treatments";
import { buildWhatsAppUrl, toWhatsAppNumber } from "@/lib/whatsapp";

/** The closing invitation: one booking button and WhatsApp for questions. */
export function ConsultationPanel({
  title = "Start with a free consultation",
  text = "Tell us what you would like to change and ask us anything. A discovery consultation lasts 15 minutes, by video or face to face, with no obligation to book.",
}: {
  title?: string;
  text?: string;
}) {
  const { contactInfo } = useSiteData();

  return (
    <section className="egp-panel bg-egp-beige">
      <div className="egp-wrap flex flex-wrap items-end justify-between gap-x-16 gap-y-5 md:gap-y-6 py-[clamp(33px,4.16vw,64px)]">
        <div className="max-w-[36em]">
          <h2 className="egp-h2 m-0" data-reveal="up">
            {title}
          </h2>
          <p className="egp-lead mb-0 mt-5" data-reveal="up">
            {text}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link className="egp-btn" href={FREE_CONSULTATION_HREF}>
            Book a free consultation
          </Link>
          {toWhatsAppNumber(contactInfo.whatsapp) && (
            <a
              className="egp-btn-outline"
              href={buildWhatsAppUrl(contactInfo.whatsapp)}
              rel="noopener noreferrer"
              target="_blank"
            >
              WhatsApp us
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
