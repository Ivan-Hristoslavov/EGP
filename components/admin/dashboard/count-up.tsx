"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";

/** A figure that counts up once when it appears. */
export function CountUp({
  value,
  format = (current) => String(Math.round(current)),
}: {
  value: number;
  format?: (current: number) => string;
}) {
  const reduced = useReducedMotion();
  const node = useRef<HTMLSpanElement>(null);
  const formatter = useRef(format);

  useEffect(() => {
    if (!node.current) return;
    if (reduced) {
      node.current.textContent = formatter.current(value);

      return;
    }
    const controls = animate(0, value, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (current) => {
        if (node.current) node.current.textContent = formatter.current(current);
      },
    });

    return () => controls.stop();
  }, [value, reduced]);

  return (
    <>
      <span ref={node} aria-hidden="true" className="tabular-nums">
        {format(value)}
      </span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}
