import { toSafeHtml } from "@/lib/rich-text";

/** Long text written in the admin panel, set in the site's typography. */
export function Prose({
  content,
  className = "",
}: {
  content: string | null | undefined;
  className?: string;
}) {
  return (
    <div
      dangerouslySetInnerHTML={{ __html: toSafeHtml(content) }}
      className={`egp-prose ${className}`}
    />
  );
}
