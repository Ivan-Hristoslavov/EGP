"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/** Price and booking button that follow along on a phone. */
export function TreatmentBar({
  name,
  price,
  href,
  label,
}: {
  name: string;
  price: string;
  href: string;
  label: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom,0px))] z-40 flex items-center justify-between gap-3 rounded-full bg-white/95 p-1.5 pl-6 text-ink shadow-xl ring-1 ring-ink/5 backdrop-blur transition-[transform,visibility] duration-500 ease-egp md:hidden ${visible ? "" : "invisible translate-y-[150%]"}`}
    >
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-[13px] text-muted">{name}</span>
        <span className="text-base font-semibold">{price}</span>
      </span>
      <Link
        className="egp-btn-green shrink-0 px-6 py-3 text-[15px]"
        href={href}
      >
        {label}
      </Link>
    </div>
  );
}
