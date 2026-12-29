import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export interface CategoryTile {
  slug: string;
  name: string;
  note?: string;
  count: number;
  /** Treatments to name on the tile, in menu order. */
  names: string[];
}

const tones = ["bg-white", "bg-egp-beige", "bg-white"];

/** Every category with a taste of what is inside; the first one is double width. */
export function CategoryGrid({ categories }: { categories: CategoryTile[] }) {
  return (
    <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 md:gap-3 lg:grid-cols-4">
      {categories.map((category, index) => {
        const wide = index === 0;
        const names = category.names.slice(0, wide ? 8 : 4);

        return (
          <li
            key={category.slug}
            className={wide ? "sm:col-span-2" : undefined}
            data-reveal="up"
            data-reveal-delay={index % 4}
          >
            <Link
              className={`group flex h-full flex-col rounded-3xl p-[clamp(16px,1.63vw,22px)] no-underline transition-[transform,box-shadow] duration-500 ease-egp hover:-translate-y-1 hover:shadow-lg ${wide ? "bg-egp-green text-white" : tones[index % tones.length]}`}
              href={`/services/${category.slug}`}
            >
              <span className="flex items-start justify-between gap-3">
                <span>
                  <span className="block text-lg font-normal leading-[1.25] tracking-[-0.02em]">
                    {category.name}
                  </span>
                  <span className="block pt-0.5 text-sm opacity-75">
                    {category.note ?? `${category.count} treatments`}
                  </span>
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 transition-transform duration-500 ease-egp group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                />
              </span>
              <span
                className={`mt-4 hidden border-t pt-4 text-[15px] leading-[1.45] sm:block ${wide ? "gap-x-6 border-white/25 sm:columns-2" : "border-ink/10"}`}
              >
                {names.map((name) => (
                  <span key={name} className="block break-inside-avoid pb-1.5">
                    {name}
                  </span>
                ))}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
