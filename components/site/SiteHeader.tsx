"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

import { announcement } from "@/content/home";
import { FREE_CONSULTATION_HREF } from "@/lib/treatments";

export interface MenuGroup {
  slug: string;
  name: string;
  note?: string;
  items: Array<{ slug: string; name: string }>;
}

const links = [
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/find-us", label: "Find Us" },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const COLUMN_LIMIT = 16;

function TreatmentsPanel({ menu }: { menu: MenuGroup[] }) {
  const [active, setActive] = useState(menu[0]?.slug);
  const group = menu.find((item) => item.slug === active) ?? menu[0];

  return (
    <div className="grid grid-cols-[244px_1fr] gap-7 p-5">
      <ul className="m-0 list-none p-0">
        {menu.map((item) => (
          <li key={item.slug}>
            <Link
              className={`flex items-center justify-between gap-4 rounded-full px-4 py-2 text-[15px] font-medium leading-6 no-underline transition-colors duration-300 ease-egp ${item.slug === group.slug ? "bg-egp-beige text-ink" : "text-muted"}`}
              href={`/services/${item.slug}`}
              onFocus={() => setActive(item.slug)}
              onMouseEnter={() => setActive(item.slug)}
            >
              {item.name}
              <span className="text-[13px] font-normal">
                {item.items.length}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <motion.div
        key={group.slug}
        animate={{ opacity: 1, x: 0 }}
        className="py-1 pr-3"
        initial={{ opacity: 0, x: 14 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        {group.note && (
          <p className="m-0 mb-2 text-sm text-muted">{group.note}</p>
        )}
        <ul className="m-0 list-none columns-2 gap-x-8 p-0">
          {group.items.slice(0, COLUMN_LIMIT).map((item) => (
            <li key={item.slug} className="break-inside-avoid">
              <Link
                className="block py-[5px] text-sm leading-snug no-underline underline-offset-4 hover:underline"
                href={`/services/${item.slug}`}
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          className="egp-link mt-1 !text-sm"
          href={`/services/${group.slug}`}
        >
          <span>
            {group.items.length > COLUMN_LIMIT
              ? `All ${group.items.length} ${group.name.toLowerCase()} treatments`
              : "Compare prices and times"}
          </span>
        </Link>
      </motion.div>
    </div>
  );
}

export function SiteHeader({ menu }: { menu: MenuGroup[] }) {
  const pathname = usePathname();
  const [panel, setPanel] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => {
    setPanel(false);
    setMobile(false);
  }, [pathname]);

  // Slims down once people scroll, and stays in view the whole way.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobile && !panel) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMobile(false);
      setPanel(false);
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = mobile ? "hidden" : "";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mobile, panel]);

  const openPanel = () => {
    clearTimeout(closeTimer.current);
    setPanel(true);
  };
  const closePanel = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setPanel(false), 160);
  };

  const linkClass = (href: string) =>
    `relative py-3 no-underline after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-500 after:ease-egp hover:after:scale-x-100 ${(href === "/" ? pathname === "/" : pathname?.startsWith(href)) ? "after:scale-x-100" : "after:scale-x-0"}`;

  return (
    <>
      <Link
        className="block bg-egp-green px-4 py-[11px] text-center text-[13px] font-medium text-white no-underline hover:bg-ink"
        href={FREE_CONSULTATION_HREF}
      >
        {announcement}
      </Link>
      <header
        className={`sticky top-0 z-50 px-[clamp(8px,1.1vw,18px)] text-ink transition-[padding] duration-500 ease-egp ${scrolled ? "py-1.5" : "py-2"}`}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setPanel(false);
          }
        }}
        onMouseLeave={closePanel}
      >
        <div
          className={`mx-auto flex items-center justify-between gap-6 rounded-full bg-white/95 pl-6 pr-2.5 backdrop-blur-md transition-[max-width,min-height,box-shadow] duration-700 ease-egp sm:pl-8 ${scrolled ? "min-h-[54px] max-w-[1180px] shadow-lg ring-1 ring-ink/5" : "min-h-[64px] max-w-[1240px]"}`}
        >
          <Link className="flex py-2.5" href="/">
            <Image
              priority
              alt="EGP Aesthetics London, home"
              className="h-[26px] w-[178px] sm:h-[29px] sm:w-[208px] object-contain"
              height={58}
              src="/images/site/logo-black.png"
              width={416}
            />
          </Link>

          <nav
            aria-label="Main"
            className="hidden items-center gap-5 whitespace-nowrap text-[15px] font-medium md:flex lg:gap-[34px]"
          >
            <Link
              className={`${linkClass("/")} hidden lg:block`}
              href="/"
              onMouseEnter={closePanel}
            >
              Home
            </Link>
            <div
              className="flex items-center"
              onFocus={openPanel}
              onMouseEnter={openPanel}
            >
              <Link
                aria-controls="treatments-panel"
                aria-expanded={panel}
                className={linkClass("/services")}
                href="/services"
              >
                Treatments
              </Link>
            </div>
            {links.map((link) => (
              <Link
                key={link.href}
                className={linkClass(link.href)}
                href={link.href}
                onMouseEnter={closePanel}
              >
                {link.label}
              </Link>
            ))}
            <Link
              className={`egp-btn min-h-0 px-6 text-[15px] ${scrolled ? "py-2.5" : "py-3.5"}`}
              href="/book"
              onMouseEnter={closePanel}
            >
              Book now
            </Link>
          </nav>

          <button
            aria-controls="mobile-menu"
            aria-expanded={mobile}
            className="flex min-h-[44px] items-center gap-3 rounded-full bg-egp-beige-lighter px-5 text-[15px] font-semibold md:hidden"
            type="button"
            onClick={() => setMobile((open) => !open)}
          >
            {mobile ? "Close" : "Menu"}
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span
                className={`absolute left-0 h-[1.5px] w-full bg-ink transition-all duration-500 ease-egp ${mobile ? "top-1.5 rotate-45" : "top-0.5"}`}
              />
              <span
                className={`absolute left-0 h-[1.5px] w-full bg-ink transition-all duration-500 ease-egp ${mobile ? "top-1.5 -rotate-45" : "top-2.5"}`}
              />
            </span>
          </button>
        </div>

        <AnimatePresence>
          {panel && menu.length > 0 && (
            <motion.div
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="absolute inset-x-[clamp(8px,1.1vw,18px)] top-full mx-auto hidden max-w-[820px] overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-ink/5 md:block"
              exit={{ opacity: 0, transition: { duration: 0.18 } }}
              id="treatments-panel"
              initial={{ opacity: 0, y: -14, scale: 0.985 }}
              transition={{ duration: 0.5, ease: EASE }}
              onMouseEnter={openPanel}
            >
              <TreatmentsPanel menu={menu} />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {mobile && (
            <motion.nav
              animate={{ opacity: 1 }}
              aria-label="Mobile"
              className="absolute inset-x-2 top-full max-h-[calc(100dvh-100px)] overflow-y-auto overscroll-contain rounded-3xl bg-white px-6 pb-8 pt-3 shadow-2xl ring-1 ring-ink/5 md:hidden"
              exit={{ opacity: 0 }}
              id="mobile-menu"
              initial={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {[
                { href: "/", label: "Home", small: false },
                { href: "/services", label: "Treatments", small: false },
                ...menu.map((group) => ({
                  href: `/services/${group.slug}`,
                  label: group.name,
                  small: true,
                })),
                ...links.map((link) => ({ ...link, small: false })),
              ].map((link, index) => (
                <motion.div
                  key={link.href}
                  animate={{ opacity: 1, y: 0 }}
                  initial={{ opacity: 0, y: 18 }}
                  transition={{
                    duration: 0.5,
                    ease: EASE,
                    delay: 0.04 + index * 0.03,
                  }}
                >
                  <Link
                    className={`block font-light no-underline ${link.small ? "py-2.5 pl-5 text-base text-muted" : "py-3 text-2xl"}`}
                    href={link.href}
                    onClick={() => setMobile(false)}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <Link
                className="egp-btn mt-6 w-full"
                href="/book"
                onClick={() => setMobile(false)}
              >
                Book now
              </Link>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
