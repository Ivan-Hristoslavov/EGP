import { PageIntro } from "@/components/site/PageIntro";
import { Prose } from "@/components/site/Prose";
import { getGdprContent } from "@/lib/gdpr-content";
import { supabaseAdmin } from "@/lib/supabase";
import { getAdminContactInfo } from "@/lib/admin-profile";

async function getContent(page: "privacy" | "terms" | "gdpr") {
  if (page === "gdpr") return getGdprContent();
  const { data } = await supabaseAdmin
    .from(page === "privacy" ? "privacy_policy" : "terms")
    .select("content")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data?.content as string | undefined;
}

/** Privacy, terms and data protection: title panel and one readable column. */
export async function LegalPage({
  title,
  page,
}: {
  title: string;
  page: "privacy" | "terms" | "gdpr";
}) {
  const [text, contact] = await Promise.all([
    getContent(page),
    getAdminContactInfo(),
  ]);
  // The panel above already carries the title; an unfilled date says nothing.
  const content = text
    ?.replace(/^\s*#\s+.*\n/, "")
    .replace(/^.*\[Date\].*$/m, "");

  return (
    <>
      <PageIntro title={title} />
      <div className="mx-auto max-w-[820px] px-[clamp(16px,2.96vw,30px)] py-[clamp(33px,3.84vw,61px)]">
        {content ? (
          <Prose content={content} />
        ) : (
          <p className="egp-lead m-0">
            This page is being updated. Please contact us at {contact.email}.
          </p>
        )}
      </div>
    </>
  );
}
