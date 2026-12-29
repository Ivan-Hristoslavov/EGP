"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { TREATMENT_CATEGORIES } from "@/lib/treatments";
import { useSiteData } from "@/contexts/SiteDataContext";
import { buildWhatsAppUrl, toWhatsAppNumber } from "@/lib/whatsapp";

/** Book, call and message, always within thumb reach on a phone. */
export function MobileBar() {
  const pathname = usePathname();
  const { contactInfo } = useSiteData();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // The booking flow has its own actions, and treatment pages their own bar.
  const service = pathname?.match(/^\/services\/([^/]+)/)?.[1];
  const onTreatment =
    service && !TREATMENT_CATEGORIES.some((item) => item.slug === service);

  if (pathname?.startsWith("/book") || onTreatment) return null;

  const item =
    "flex min-h-[48px] flex-1 items-center justify-center rounded-full text-[15px] font-medium no-underline";

  return (
    <nav
      aria-label="Quick contact"
      className={`fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom,0px))] z-40 flex rounded-full bg-white/95 p-1.5 shadow-xl ring-1 ring-ink/5 backdrop-blur transition-[transform,visibility] duration-500 ease-egp md:hidden ${visible ? "" : "invisible translate-y-[150%]"}`}
    >
      <a
        className={`${item} text-ink`}
        href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}
      >
        Call
      </a>
      {toWhatsAppNumber(contactInfo.whatsapp) && (
        <a
          className={`${item}  text-ink`}
          href={buildWhatsAppUrl(
            contactInfo.whatsapp,
            "Hi! I'd like to book a treatment.",
          )}
          rel="noopener noreferrer"
          target="_blank"
        >
          WhatsApp
        </a>
      )}
      <Link
        className={`${item} grow-[1.4] bg-egp-green text-white`}
        href="/book"
      >
        Book now
      </Link>
    </nav>
  );
}
