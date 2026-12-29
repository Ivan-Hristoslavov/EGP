"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { TimeBar } from "@/components/site/TimeBar";

export interface Favourite {
  slug: string;
  name: string;
  tag: string;
  price: string;
  text: string;
  duration: string;
  downtime: string | null;
  results: string | null;
}

/** Card colours repeat in threes, so the row never reads as a grid. */
const tones = ["bg-egp-beige", "bg-paper", "bg-egp-beige-lighter"];

/** A row to swipe or scroll through. */
export function Favourites({ items }: { items: Favourite[] }) {
  const rail = useRef<HTMLUListElement>(null);
  const move = (direction: 1 | -1) => {
    const element = rail.current;
    const card = element?.firstElementChild as HTMLElement | null;

    if (!element || !card) return;
    element.scrollBy({
      left: direction * (card.offsetWidth + 14),
      behavior: "smooth",
    });
  };
  const arrow =
    "flex h-11 w-11 items-center justify-center rounded-full bg-paper text-ink transition-colors duration-300 hover:bg-egp-green hover:text-white";

  return (
    <div>
      <ul
        ref={rail}
        className="egp-rail m-0 list-none !gap-3.5 px-[max(clamp(16px,2.96vw,30px),calc(50vw-590px))] pb-1 pt-1 md:pb-5"
        style={{
          scrollPaddingInline:
            "max(clamp(16px,2.96vw,30px),calc(50vw - 590px))",
        }}
      >
        {items.map((item, index) => (
          <li key={item.slug} className="w-[min(76vw,400px)] shrink-0">
            <Link
              className={`group flex h-full flex-col gap-3 md:gap-4 rounded-4xl p-[clamp(19px,1.78vw,27px)] no-underline transition-[transform,box-shadow] duration-500 ease-egp hover:-translate-y-2 hover:shadow-xl ${tones[index % tones.length]}`}
              data-reveal="up"
              data-reveal-delay={Math.min(index, 3)}
              href={`/services/${item.slug}`}
            >
              <span className="flex items-center justify-between gap-4 text-base">
                <span className="rounded-full bg-white/70 px-3.5 py-1.5 text-sm">
                  {item.tag}
                </span>
                <span className="font-medium">{item.price}</span>
              </span>
              <h3 className="m-0 text-balance text-[clamp(19px,1.6vw,22px)] font-light leading-[1.15] tracking-[-0.03em]">
                {item.name}
              </h3>
              <span className="line-clamp-4 text-[15px] leading-[1.5] text-muted md:line-clamp-none md:leading-[1.6]">
                {item.text}
              </span>
              <span className="mt-auto block pt-2 md:pt-6">
                <TimeBar
                  clinic={item.duration}
                  recovery={item.downtime}
                  results={item.results}
                />
                <span className="egp-link mt-1 md:mt-5">
                  <span>Learn more</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="egp-wrap mt-2 hidden gap-2.5 md:flex">
        <button
          aria-label="Previous treatments"
          className={arrow}
          type="button"
          onClick={() => move(-1)}
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={1.5} />
        </button>
        <button
          aria-label="More treatments"
          className={arrow}
          type="button"
          onClick={() => move(1)}
        >
          <ArrowRight className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
