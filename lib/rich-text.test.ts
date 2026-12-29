import { describe, expect, it } from "vitest";

import { toSafeHtml } from "./rich-text";

describe("toSafeHtml", () => {
  it("turns Markdown and plain lines into HTML", () => {
    const html = toSafeHtml("# Title\nOne **bold** line\n\n- a\n- b\n1. first");

    expect(html).toContain("<h2>Title</h2>");
    expect(html).toContain("<p>One <strong>bold</strong> line</p>");
    expect(html.replace(/\n/g, "")).toContain(
      "<ul><li>a</li><li>b</li></ul><ol><li>first</li></ol>",
    );
  });

  it("recognises subheadings in plain text", () => {
    const html = toSafeHtml(
      "What Are Exosomes?\nStimulate collagen production\nThey are small.",
    );

    expect(html).toContain("<h3>What Are Exosomes?</h3>");
    expect(html).toContain("<p>Stimulate collagen production</p>");
  });

  it("removes scripts and unsafe links", () => {
    expect(toSafeHtml("<p>ok</p><script>alert(1)</script>")).toBe("<p>ok</p>");
    expect(toSafeHtml("[x](javascript:alert(1))")).not.toContain("href");
    expect(toSafeHtml("a < b")).toBe("<p>a &lt; b</p>");
  });
});
