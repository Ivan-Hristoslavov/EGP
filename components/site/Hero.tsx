"use client";

import type { HeroSlide } from "@/lib/hero-defaults";

import { type ReactNode, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";

const SLIDE_MS = 5500;

/** The clinic's photographs take turns beside the headline. */
export function Hero({
  slides,
  children,
}: {
  slides: HeroSlide[];
  children: ReactNode;
}) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // Later photographs load once the page is up, so the first one stays fast.
  const [ready, setReady] = useState(false);
  const start = useRef<number | null>(null);
  const many = slides.length > 1;
  // Known only in the browser, so the first render must not depend on it.
  const reduced = ready && prefersReduced;
  const playing = many && ready && !paused && !reduced;

  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => setIndex((index + 1) % slides.length),
      SLIDE_MS,
    );

    return () => clearTimeout(timer);
  }, [index, playing, slides.length]);

  const swipe = (end: number) => {
    const distance = start.current === null ? 0 : end - start.current;

    start.current = null;
    if (!many || Math.abs(distance) < 40) return;
    setIndex((index + (distance < 0 ? 1 : -1) + slides.length) % slides.length);
  };

  return (
    <section className="egp-panel bg-mist">
      <div className="relative mx-auto flex max-w-[1440px] flex-col lg:min-h-[clamp(400px,40vw,576px)] lg:flex-row lg:items-center">
        <div className="relative z-10 flex min-w-0 flex-col justify-center gap-5 pb-[clamp(24px,3.2vw,61px)] pl-[max(clamp(16px,2.96vw,30px),calc(48.9vw-590px))] pr-4 pt-[clamp(30px,4.48vw,67px)] lg:w-[54%] lg:gap-6 lg:pb-[clamp(56px,6vw,90px)]">
          {children}
        </div>
        <div
          aria-label="Photographs of the clinic"
          aria-roledescription="carousel"
          className="relative min-h-[300px] touch-pan-y sm:min-h-[440px] lg:absolute lg:inset-y-0 lg:right-0 lg:min-h-0 lg:w-[60%]"
          role="group"
          onPointerDown={(event) => {
            start.current = event.clientX;
          }}
          onPointerUp={(event) => swipe(event.clientX)}
        >
          <div className="absolute inset-0 overflow-hidden lg:[mask-image:linear-gradient(90deg,transparent_0,#000_30%)]">
            {slides.map((slide, position) => {
              const active = position === index;

              if (position > 0 && !ready) return null;

              return (
                <div
                  key={slide.image}
                  aria-hidden={!active}
                  className={`absolute inset-0 transition-opacity duration-1000 ease-egp ${active ? "opacity-100" : "opacity-0"}`}
                >
                  <Image
                    fill
                    alt={slide.alt}
                    className={`object-cover transition-transform ease-linear motion-reduce:transform-none ${active && playing ? "scale-[1.05] duration-[6500ms]" : "scale-100 duration-1000"} ${position === 0 ? "egp-settle" : ""}`}
                    draggable={false}
                    priority={position === 0}
                    quality={90}
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    src={slide.image}
                    style={{ objectPosition: slide.position }}
                  />
                </div>
              );
            })}
          </div>
          {many && (
            <div className="absolute bottom-[clamp(30px,3.6vw,58px)] right-[clamp(14px,2.4vw,34px)] flex items-center rounded-full bg-white/85 pl-2 text-ink backdrop-blur-md">
              {slides.map((slide, position) => (
                <button
                  key={slide.image}
                  aria-current={position === index}
                  aria-label={`Photo ${position + 1} of ${slides.length}`}
                  className="flex h-11 items-center px-1.5"
                  type="button"
                  onClick={() => setIndex(position)}
                >
                  <span
                    className={`block h-1.5 overflow-hidden rounded-full bg-ink/20 transition-[width] duration-500 ease-egp ${position === index ? "w-10" : "w-3"}`}
                  >
                    {position === index && (
                      <span
                        key={String(playing)}
                        className="block h-full w-full origin-left rounded-full bg-ink"
                        style={
                          playing
                            ? {
                                animation: `egp-grow-x ${SLIDE_MS}ms linear both`,
                              }
                            : undefined
                        }
                      />
                    )}
                  </span>
                </button>
              ))}
              {!reduced && (
                <button
                  aria-label={paused ? "Play photos" : "Pause photos"}
                  className="flex h-11 w-11 items-center justify-center"
                  type="button"
                  onClick={() => setPaused(!paused)}
                >
                  {paused ? (
                    <Play className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Pause className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
