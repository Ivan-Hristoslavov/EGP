"use client";

import type { GalleryPair } from "@/lib/home-data";

import { useState } from "react";
import Image from "next/image";

/** Drag, tap or use the arrow keys to wipe between the two photographs. */
function CompareSlider({ pair }: { pair: GalleryPair }) {
  const [position, setPosition] = useState(50);

  return (
    <figure className="group egp-contour m-0 aspect-[4/3] select-none lg:aspect-[16/10] bg-mist">
      <Image
        fill
        alt={`${pair.title}, after treatment`}
        className="origin-[50%_40%] scale-[1.2] object-cover"
        draggable={false}
        quality={90}
        sizes="(min-width: 900px) 660px, 100vw"
        src={pair.after}
      />
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <Image
          fill
          alt={`${pair.title}, before treatment`}
          className="origin-[50%_40%] scale-[1.2] object-cover"
          draggable={false}
          quality={90}
          sizes="(min-width: 900px) 660px, 100vw"
          src={pair.before}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-px bg-white"
        style={{ left: `${position}%` }}
      >
        <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-lg transition-transform duration-500 ease-egp group-hover:scale-110">
          <svg fill="none" height="14" viewBox="0 0 24 14" width="24">
            <path
              d="M7 1 1 7l6 6M17 1l6 6-6 6"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </span>
      </div>
      <span
        aria-hidden="true"
        className="absolute bottom-5 left-5 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-ink"
      >
        Before
      </span>
      <span
        aria-hidden="true"
        className="absolute bottom-5 right-5 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-ink"
      >
        After
      </span>
      <input
        aria-label={`Compare before and after: ${pair.title}`}
        className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0 [&:focus-visible+span]:opacity-100"
        max={100}
        min={0}
        type="range"
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] border-4 border-egp-green opacity-0"
      />
    </figure>
  );
}

/** Photographs taken at different angles sit next to each other. */
function ComparePair({ pair }: { pair: GalleryPair }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {(["before", "after"] as const).map((stage) => (
        <figure
          key={stage}
          className={`egp-rise m-0 ${stage === "after" ? "mt-[clamp(19px,2.56vw,38px)]" : ""}`}
        >
          <div
            className={`aspect-[3/4] bg-mist ${stage === "before" ? "egp-contour" : "egp-contour-end"}`}
          >
            <Image
              fill
              alt={`${pair.title}, ${stage} treatment`}
              className="object-cover object-[50%_35%]"
              quality={90}
              sizes="(min-width: 900px) 330px, 50vw"
              src={pair[stage]}
            />
          </div>
          <figcaption className="pt-3 text-[15px] font-medium capitalize">
            {stage}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function BeforeAfter({ pairs }: { pairs: GalleryPair[] }) {
  const [index, setIndex] = useState(0);
  const pair = pairs[index];

  if (!pair) return null;

  return (
    <div className="egp-wrap egp-section grid items-center gap-x-[clamp(24px,4vw,56px)] grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] gap-y-6 md:gap-y-7">
      <div className="flex flex-col items-start gap-3.5 md:gap-[22px]">
        <h2 className="egp-h2 m-0" data-reveal="up">
          Before &amp; After
        </h2>
        {pairs.length > 1 && (
          <div className="-mx-4 flex w-[calc(100%+2rem)] gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:w-full md:flex-wrap md:gap-2.5 md:px-0">
            {pairs.map((item, i) => (
              <button
                key={item.id}
                aria-pressed={i === index}
                className={`egp-chip text-left md:max-w-full md:whitespace-normal ${i === index ? "" : "!bg-paper hover:!bg-egp-beige"}`}
                type="button"
                onClick={() => setIndex(i)}
              >
                {item.title}
              </button>
            ))}
          </div>
        )}
        <p className="m-0 text-sm text-soft">
          Photographs published with client consent • Results may vary
        </p>
      </div>
      <div data-reveal="wipe">
        {pair.aligned ? (
          <CompareSlider key={pair.id} pair={pair} />
        ) : (
          <ComparePair key={pair.id} pair={pair} />
        )}
      </div>
    </div>
  );
}
