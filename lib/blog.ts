import "server-only";

import { supabaseAdmin } from "@/lib/supabase";

export interface BlogSummary {
  slug: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  featured_image_url: string | null;
  published_at: string | null;
  read_time_minutes: number | null;
}

export interface BlogPost extends BlogSummary {
  content: string;
  updated_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
}

const SUMMARY =
  "slug, title, excerpt, category, featured_image_url, published_at, read_time_minutes";

/** Published posts, newest first. */
export async function getBlogPosts(): Promise<BlogSummary[]> {
  const { data } = await supabaseAdmin
    .from("blog_posts")
    .select(SUMMARY)
    .eq("is_published", true)
    .order("published_at", { ascending: false });

  return (data ?? []) as BlogSummary[];
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const { data } = await supabaseAdmin
    .from("blog_posts")
    .select(`${SUMMARY}, content, updated_at, seo_title, seo_description`)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  return data as BlogPost | null;
}

export const blogDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Europe/London",
      })
    : "";
