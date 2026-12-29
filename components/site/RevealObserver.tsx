"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

const FRAMES: Record<string, Keyframe[]> = {
  up: [
    { opacity: 0, transform: "translateY(28px)" },
    { opacity: 1, transform: "none" },
  ],
  wipe: [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }],
  line: [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
};

/**
 * Plays an entrance once for every `[data-reveal]` element as it scrolls in.
 *
 * Nothing is hidden up front: the animation is started by the script when the
 * element appears, so content stays visible without JavaScript, for crawlers
 * and for people who ask for reduced motion.
 *
 * `data-reveal="up|wipe|line"`, `data-reveal-delay="<step>"` staggers siblings.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;

        observer.unobserve(element);
        element.animate(FRAMES[element.dataset.reveal || "up"] ?? FRAMES.up, {
          duration: element.dataset.reveal === "wipe" ? 1200 : 900,
          delay: Number(element.dataset.revealDelay ?? 0) * 80,
          easing: EASING,
          fill: "backwards",
        });
      }
    });

    const scan = (root: ParentNode) => {
      root.querySelectorAll("[data-reveal]").forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        // What is already on screen was painted by the page entrance.
        if (element.getBoundingClientRect().top < window.innerHeight) return;
        observer.observe(element);
      });
    };

    scan(document);
    const mutations = new MutationObserver((records) => {
      if (records.some((record) => record.addedNodes.length)) scan(document);
    });

    mutations.observe(
      document.getElementById("main-content") ?? document.body,
      {
        childList: true,
        subtree: true,
      },
    );

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [pathname]);

  return null;
}
