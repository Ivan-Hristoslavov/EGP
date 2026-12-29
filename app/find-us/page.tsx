import Image from "next/image";

import { ClinicMap } from "@/components/site/ClinicMap";
import { ConsultationPanel } from "@/components/site/ConsultationPanel";
import { siteConfig } from "@/config/site";
import { findUs } from "@/content/find-us";
import { getAdminProfile } from "@/lib/admin-profile";
import { formatOpeningHours } from "@/lib/opening-hours";
import { supabaseAdmin } from "@/lib/supabase";
import { buildWhatsAppUrl, toWhatsAppNumber } from "@/lib/whatsapp";

export const revalidate = 300;

export default async function FindUsPage() {
  const [profile, { data: workingHours }] = await Promise.all([
    getAdminProfile(),
    supabaseAdmin
      .from("working_hours")
      .select("day_of_week, start_time, end_time, is_working_day"),
  ]);
  const hours = formatOpeningHours(workingHours ?? []);
  const address = profile?.company_address || siteConfig.contact.address.full;
  const phone = profile?.phone || siteConfig.contact.phone;
  const email = profile?.business_email || siteConfig.contact.email;
  const whatsapp = profile?.whatsapp || phone;
  const links = [
    { label: phone, href: `tel:${phone.replace(/\s/g, "")}` },
    { label: email, href: `mailto:${email}` },
    ...(toWhatsAppNumber(whatsapp)
      ? [{ label: "WhatsApp", href: buildWhatsAppUrl(whatsapp) }]
      : []),
  ];

  return (
    <>
      <section className="egp-panel bg-egp-beige">
        <div className="egp-wrap grid gap-x-16 gap-y-6 md:gap-y-7 pb-[clamp(82px,10.24vw,154px)] pt-[clamp(30px,3.84vw,59px)] lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div>
            <h1 className="egp-h1 egp-rise m-0">{findUs.title}</h1>
            <p className="egp-h3 egp-rise m-0 mt-4">{findUs.subtitle}</p>
          </div>
          <p className="egp-lead egp-rise m-0 max-w-[36em]">{findUs.intro}</p>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-[clamp(54px,7.68vw,122px)] grid max-w-[1240px] gap-3 px-[clamp(16px,2.96vw,30px)] lg:grid-cols-[1.7fr_1fr]">
        <ClinicMap address={address} />
        <div
          className="flex flex-col justify-between gap-10 rounded-4xl bg-egp-green p-[clamp(21px,2.37vw,36px)] text-white"
          id="contact"
        >
          <div>
            <h2 className="m-0 text-sm font-normal text-white/80">Address</h2>
            <p className="m-0 mt-2 text-[clamp(19px,1.6vw,22px)] font-light leading-[1.25] tracking-[-0.025em]">
              {address}
            </p>
            <a
              className="egp-btn-light mt-7"
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`}
              rel="noopener noreferrer"
              target="_blank"
            >
              Get directions
            </a>
          </div>
          <ul className="m-0 flex list-none flex-col p-0">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  className="egp-link break-all !text-base"
                  href={link.href}
                  {...(link.href.startsWith("http")
                    ? { rel: "noopener noreferrer", target: "_blank" }
                    : {})}
                >
                  <span>{link.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="pb-[clamp(44px,5.12vw,77px)] pt-[clamp(19px,2.56vw,41px)]">
        <div className="egp-wrap grid gap-3 sm:grid-cols-2">
          <div className="egp-contour relative aspect-[3/2]" data-reveal="wipe">
            <Image
              fill
              alt="Treatment room at the clinic"
              className="egp-drift object-cover"
              quality={90}
              sizes="(min-width: 640px) 50vw, 100vw"
              src="/images/site/room.jpg"
            />
          </div>
          <div
            className="egp-contour-end relative aspect-[3/2]"
            data-reveal="wipe"
          >
            <Image
              fill
              alt="EGP Aesthetics sign on the reception wall"
              className="egp-drift object-cover"
              quality={90}
              sizes="(min-width: 640px) 50vw, 100vw"
              src="/images/site/sign.jpg"
            />
          </div>
        </div>
      </section>

      {hours.length > 0 && (
        <section className="pb-[clamp(44px,5.12vw,77px)]">
          <div className="egp-wrap grid gap-y-5">
            <h2 className="egp-h2 m-0" data-reveal="up">
              Opening Hours
            </h2>
            <dl
              className="m-0 grid gap-2 sm:grid-cols-3 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none"
              data-reveal="up"
            >
              {hours.map((line) => (
                <div
                  key={line.label}
                  className={`flex items-baseline justify-between gap-x-3 gap-y-2 rounded-3xl px-6 py-4 sm:flex-col sm:py-5 ${line.open ? "bg-egp-beige" : "bg-paper text-muted"}`}
                >
                  <dt className="text-base">{line.label}</dt>
                  <dd className="m-0 whitespace-nowrap text-xl font-light">
                    {line.hours}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <section className="egp-panel mb-[clamp(8px,1.1vw,18px)] bg-egp-beige-lighter">
        <div className="egp-wrap egp-section">
          <h2 className="egp-h2 m-0 mb-[clamp(19px,2.66vw,41px)]">
            Getting Here
          </h2>
          <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-3">
            {findUs.gettingHere.map((item, index) => (
              <li
                key={item.title}
                className="rounded-4xl bg-white p-[clamp(21px,2.22vw,33px)]"
                data-reveal="up"
                data-reveal-delay={index}
              >
                <h3 className="egp-h3 m-0">{item.title}</h3>
                <p className="egp-body m-0 mt-5">{item.text}</p>
              </li>
            ))}
          </ul>
          <div
            className="mt-6 grid gap-x-16 gap-y-3 rounded-4xl bg-white p-[clamp(21px,2.22vw,33px)] md:grid-cols-[1fr_2fr] md:items-baseline"
            data-reveal="up"
          >
            <h3 className="egp-h3 m-0">Parking</h3>
            <p className="egp-lead m-0">{findUs.parking}</p>
          </div>
        </div>
      </section>

      <ConsultationPanel />
    </>
  );
}
