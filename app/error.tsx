"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="egp-panel my-1 bg-egp-beige px-[clamp(24px,3.2vw,51px)] py-[clamp(56px,5.76vw,83px)]">
      <h1 className="egp-h1 m-0">Something went wrong</h1>
      <p className="egp-lead m-0 mt-6">
        Please try again. If it keeps happening, contact us.
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <button className="egp-btn" type="button" onClick={reset}>
          Try again
        </button>
        <Link className="egp-btn-outline" href="/find-us#contact">
          Contact us
        </Link>
      </div>
    </section>
  );
}
