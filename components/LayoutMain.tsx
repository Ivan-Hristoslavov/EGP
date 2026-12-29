"use client";

import type { MenuGroup } from "@/components/site/SiteHeader";
import type { OpeningHoursLine } from "@/lib/opening-hours";

import { usePathname } from "next/navigation";

import { MobileBar } from "@/components/site/MobileBar";
import { RevealObserver } from "@/components/site/RevealObserver";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

/** Public site frame. The admin panel brings its own. */
export default function LayoutMain({
  children,
  menu,
  hours,
  pressEnabled,
}: {
  children: React.ReactNode;
  menu: MenuGroup[];
  hours: OpeningHoursLine[];
  pressEnabled: boolean;
}) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) return <>{children}</>;

  return (
    <div className="egp-site flex min-h-screen flex-col bg-white text-ink">
      <a
        className="absolute left-4 top-4 z-[99] -translate-y-[200%] rounded-full bg-ink px-5 py-3 text-sm font-medium text-white focus:translate-y-0"
        href="#main-content"
      >
        Skip to main content
      </a>
      <SiteHeader menu={menu} />
      <main className="grow" id="main-content">
        {children}
      </main>
      <SiteFooter hours={hours} pressEnabled={pressEnabled} />
      <MobileBar />
      <RevealObserver />
    </div>
  );
}
