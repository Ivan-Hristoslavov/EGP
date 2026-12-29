"use client";

import type { BlogSummary } from "@/lib/blog";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export type BlogCard = BlogSummary & { date: string };

const tones = ["bg-egp-beige", "bg-paper", "bg-egp-beige-lighter", "bg-mist"];

export function BlogList({ posts }: { posts: BlogCard[] }) {
  const [category, setCategory] = useState<string | null>(null);
  const categories = posts
    .map((post) => post.category)
    .filter(
      (name, index, all): name is string =>
        Boolean(name) && all.indexOf(name) === index,
    );
  const shown = posts.filter((post) => !category || post.category === category);

  return (
    <>
      {categories.length > 1 && (
        <div
          aria-label="Filter by category"
          className="egp-rail egp-wrap mb-[clamp(16px,1.78vw,27px)] py-1"
          role="group"
        >
          {[null, ...categories].map((name) => (
            <button
              key={name ?? "all"}
              aria-pressed={category === name}
              className="egp-chip !bg-paper aria-pressed:!bg-egp-green"
              type="button"
              onClick={() => setCategory(name)}
            >
              {name ?? "All"}
            </button>
          ))}
        </div>
      )}
      <ul className="egp-wrap my-0 grid list-none gap-3 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((post, index) => (
          <li
            key={post.slug}
            className={index === 0 ? "md:col-span-2" : undefined}
          >
            <Link
              className={`group flex h-full flex-col overflow-hidden rounded-4xl text-ink no-underline transition-colors duration-500 ease-egp hover:bg-sand ${tones[index % tones.length]}`}
              href={`/blog/${post.slug}`}
            >
              {post.featured_image_url && (
                <span className="relative m-2.5 mb-0 block aspect-[16/9] overflow-hidden rounded-[28px]">
                  <Image
                    fill
                    alt=""
                    className="object-cover transition-transform duration-1000 ease-egp group-hover:scale-105"
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    unoptimized
                    src={post.featured_image_url}
                  />
                </span>
              )}
              <span className="flex flex-1 flex-col justify-between gap-6 md:gap-8 p-[clamp(19px,2.07vw,33px)]">
                <span>
                  <span className="flex items-start justify-between gap-4 text-sm text-muted">
                    {post.category}
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-transform duration-500 ease-egp group-hover:rotate-45">
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-5 w-5"
                        strokeWidth={1.5}
                      />
                    </span>
                  </span>
                  <span
                    className={`mt-4 block text-balance font-light leading-[1.18] tracking-[-0.03em] ${index === 0 ? "text-[clamp(20px,1.8vw,24px)]" : "text-[clamp(19px,1.6vw,22px)]"}`}
                  >
                    {post.title}
                  </span>
                  {index === 0 && post.excerpt && (
                    <span className="mt-5 line-clamp-4 block max-w-[42em] text-base leading-[1.65]">
                      {post.excerpt}
                    </span>
                  )}
                </span>
                <span className="text-sm text-muted">
                  {post.date}
                  {post.read_time_minutes
                    ? `, ${post.read_time_minutes} min read`
                    : ""}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
