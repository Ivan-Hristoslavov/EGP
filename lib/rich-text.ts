import {
  aboutContentLooksLikeHtml,
  sanitizeAboutBodyHtml,
} from "@/lib/sanitize-about-html";

const escape = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const inline = (text: string) =>
  escape(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(
      /\[([^\]]+)\]\(((?:https?:\/\/|\/|mailto:|tel:)[^)\s]+)\)/g,
      '<a href="$2">$1</a>',
    );

/**
 * In text without any markup, a short line set in title case is a subheading:
 * "How Does It Work?" but not "stimulate collagen and elastin production".
 */
const isTitleLine = (line: string) => {
  const words = line.match(/[A-Za-z][\w’'-]*/g)?.filter((w) => w.length > 3);

  return Boolean(
    words &&
      words.length > 0 &&
      line.length <= 80 &&
      !/[.,:;]$/.test(line) &&
      words.every((word) => /^[A-Z]/.test(word)),
  );
};

/**
 * Text from the admin panel arrives as HTML, as simple Markdown or as plain
 * lines. All three come out as clean HTML that is safe to place on a page.
 */
export function toSafeHtml(content: string | null | undefined): string {
  const text = content?.trim() ?? "";

  if (!text) return "";
  if (aboutContentLooksLikeHtml(text)) return sanitizeAboutBodyHtml(text);
  const marked = /^\s*#{1,4}\s/m.test(text);
  const out: string[] = [];
  let list: "ul" | "ol" | null = null;
  const close = () => {
    if (list) out.push(`</${list}>`);
    list = null;
  };

  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    const item = line.match(/^(?:([-*•])|\d+[.)])\s+(.*)$/);

    if (item) {
      const kind = item[1] ? "ul" : "ol";

      if (list !== kind) {
        close();
        out.push(`<${kind}>`);
        list = kind;
      }
      out.push(`<li>${inline(item[2])}</li>`);
      continue;
    }
    if (!line) continue;
    close();
    if (heading) {
      // The page title is the only first-level heading.
      const level = Math.min(Math.max(heading[1].length, 2), 4);

      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
    } else if (/^-{3,}$/.test(line)) {
      out.push("<hr>");
    } else if (!marked && isTitleLine(line)) {
      out.push(`<h3>${inline(line)}</h3>`);
    } else {
      out.push(`<p>${inline(line)}</p>`);
    }
  }
  close();

  return sanitizeAboutBodyHtml(out.join("\n"));
}
