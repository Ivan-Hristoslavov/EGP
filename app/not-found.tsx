import Link from "next/link";

import { TREATMENT_CATEGORIES } from "@/lib/treatments";

export default function NotFound() {
  return (
    <section className="egp-panel my-1 bg-egp-beige">
      <div className="egp-wrap py-[clamp(56px,5.76vw,83px)]">
        <h1 className="egp-h1 egp-rise m-0">Page not found</h1>
        <p className="egp-lead egp-rise m-0 mt-6 max-w-[34em]">
          The page may have moved. Choose a treatment category or go back to the
          home page.
        </p>
        <div className="mt-9 flex flex-wrap gap-2.5">
          {TREATMENT_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              className="egp-chip"
              href={`/services/${category.slug}`}
            >
              {category.name}
            </Link>
          ))}
        </div>
        <Link className="egp-btn mt-9" href="/">
          Home
        </Link>
      </div>
    </section>
  );
}
