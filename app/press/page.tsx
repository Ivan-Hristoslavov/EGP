import type { Metadata } from "next";

import Image from "next/image";
import { notFound } from "next/navigation";

import { PageIntro } from "@/components/site/PageIntro";
import { siteConfig } from "@/config/site";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Awards & Press",
    alternates: {
      canonical: `${siteConfig.url}/press`,
    },
  };
}

async function isPressPageEnabled() {
  try {
    const { data, error } = await supabaseAdmin
      .from("admin_settings")
      .select("value")
      .eq("key", "press_page_enabled")
      .single();

    if (error && error.code !== "PGRST116") {
      console.error("Error checking press page setting:", error);

      return true; // Default to enabled if error
    }

    // Default to true if setting doesn't exist
    return data?.value === true || data?.value === "true" || data === null;
  } catch (error) {
    console.error("Error in isPressPageEnabled:", error);

    return true; // Default to enabled on error
  }
}

interface PressItem {
  id: string;
  type: "award" | "press_feature";
  title: string;
  organisation?: string | null;
  publication?: string | null;
  year?: string | null;
  date?: string | null;
  description?: string | null;
  image_url?: string | null;
}

async function getPressItems(): Promise<PressItem[]> {
  const { data } = await supabaseAdmin
    .from("press")
    .select("*")
    .order("is_featured", { ascending: false })
    .order("display_order", { ascending: true });

  return (data ?? []) as PressItem[];
}

const year = (item: PressItem) =>
  item.year || (item.date ? String(new Date(item.date).getFullYear()) : "");

export default async function PressPage() {
  if (!(await isPressPageEnabled())) notFound();
  const items = await getPressItems();

  return (
    <>
      <PageIntro title="Awards and press" />
      <div className="egp-wrap py-[clamp(27px,3.2vw,51px)]">
        {items.length === 0 && (
          <p className="egp-lead m-0">Nothing to show here yet.</p>
        )}
        <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col overflow-hidden rounded-4xl bg-paper"
              data-reveal="up"
            >
              {item.image_url && (
                <span className="relative m-2.5 mb-0 block aspect-[4/3] overflow-hidden rounded-[28px] bg-white">
                  <Image
                    fill
                    unoptimized
                    alt={item.title}
                    className="object-contain"
                    src={item.image_url}
                  />
                </span>
              )}
              <div className="p-[clamp(19px,2.22vw,33px)]">
                <p className="m-0 text-sm text-muted">
                  {[item.organisation || item.publication, year(item)]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <h2 className="egp-h3 m-0 mt-3">{item.title}</h2>
                {item.description && (
                  <p className="m-0 mt-4 whitespace-pre-line leading-[1.7]">
                    {item.description}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
