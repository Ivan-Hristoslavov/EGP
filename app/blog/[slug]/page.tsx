import type { Metadata } from "next";

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ConsultationPanel } from "@/components/site/ConsultationPanel";
import { Prose } from "@/components/site/Prose";
import { siteConfig } from "@/config/site";
import { blogDate, getBlogPost, getBlogPosts } from "@/lib/blog";
import { canonicalUrl, defaultOgImages, toMetaDescription } from "@/lib/seo";

export const revalidate = 300;

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    return {
      title: `Post Not Found | ${siteConfig.name}`,
    };
  }

  const title = post.seo_title || `${post.title} | ${siteConfig.name}`;
  const description = toMetaDescription(
    post.seo_description ||
      post.excerpt ||
      `Read about ${post.title} at EGP Aesthetics London.`,
  );
  const published = post.published_at ? new Date(post.published_at) : undefined;
  const modified = post.updated_at ? new Date(post.updated_at) : published;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl(`/blog/${slug}`),
    },
    openGraph: {
      title: post.title,
      description,
      url: canonicalUrl(`/blog/${slug}`),
      type: "article",
      locale: "en_GB",
      siteName: siteConfig.name,
      publishedTime: published?.toISOString(),
      modifiedTime: modified?.toISOString(),
      images: post.featured_image_url
        ? [
            {
              url: post.featured_image_url.startsWith("http")
                ? post.featured_image_url
                : canonicalUrl(
                    post.featured_image_url.startsWith("/")
                      ? post.featured_image_url
                      : `/${post.featured_image_url}`,
                  ),
              alt: post.title,
            },
          ]
        : defaultOgImages(post.title),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: post.featured_image_url
        ? [
            post.featured_image_url.startsWith("http")
              ? post.featured_image_url
              : canonicalUrl(
                  post.featured_image_url.startsWith("/")
                    ? post.featured_image_url
                    : `/${post.featured_image_url}`,
                ),
          ]
        : [canonicalUrl("/opengraph-image")],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const [post, posts] = await Promise.all([getBlogPost(slug), getBlogPosts()]);

  if (!post) notFound();
  const others = posts.filter((item) => item.slug !== slug);
  const more = [
    ...others.filter((item) => item.category === post.category),
    ...others.filter((item) => item.category !== post.category),
  ].slice(0, 3);

  return (
    <>
      <article>
        <header className="egp-panel bg-egp-beige">
          <div className="mx-auto max-w-[1080px] px-[clamp(16px,2.96vw,30px)] pb-[clamp(30px,3.84vw,58px)] pt-[clamp(19px,2.96vw,41px)]">
            <Link className="egp-link" href="/blog">
              <span>Blog</span>
            </Link>
            <h1 className="egp-rise m-0 mt-7 text-balance text-[clamp(24px,2.5vw,32px)] font-light leading-[1.1] tracking-[-0.035em]">
              {post.title}
            </h1>
            <p className="m-0 mt-6 text-muted">
              {[
                post.category,
                blogDate(post.published_at),
                post.read_time_minutes && `${post.read_time_minutes} min read`,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>
        </header>
        <div className="mx-auto max-w-[780px] px-[clamp(16px,2.96vw,30px)] py-[clamp(27px,3.2vw,51px)]">
          {post.featured_image_url && (
            <div className="egp-contour relative mb-12 aspect-[3/2]">
              <Image
                fill
                priority
                alt=""
                className="object-cover"
                sizes="(min-width: 780px) 780px, 100vw"
                unoptimized
                src={post.featured_image_url}
              />
            </div>
          )}
          {post.excerpt && (
            <p className="egp-lead m-0 mb-6 md:mb-6 text-[clamp(17px,1.4vw,20px)] font-light">
              {post.excerpt}
            </p>
          )}
          <Prose content={post.content} />
        </div>
      </article>

      {more.length > 0 && (
        <section className="pb-[clamp(38px,4.48vw,70px)]">
          <h2 className="egp-wrap egp-h3 mb-6 mt-0">More articles</h2>
          <ul className="egp-wrap my-0 grid list-none gap-3 md:grid-cols-3">
            {more.map((item) => (
              <li key={item.slug}>
                <Link
                  className="flex h-full min-h-[220px] flex-col justify-between gap-8 rounded-4xl bg-paper p-[clamp(19px,1.92vw,30px)] text-ink no-underline transition-colors duration-500 ease-egp hover:bg-egp-beige"
                  href={`/blog/${item.slug}`}
                >
                  <span className="text-sm text-muted">{item.category}</span>
                  <span className="text-balance text-[clamp(17px,1.4vw,20px)] font-light leading-[1.22] tracking-[-0.025em]">
                    {item.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ConsultationPanel />
    </>
  );
}
