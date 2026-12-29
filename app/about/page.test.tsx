import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import AboutPage, { generateMetadata } from "./page";

import copy from "@/content/about.json";

const orderMock = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    from: () => ({
      select: () => ({ eq: () => ({ order: orderMock }) }),
    }),
  }),
}));
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <img alt={alt} src={src} />
  ),
}));
vi.mock("@/components/site/ConsultationPanel", () => ({
  ConsultationPanel: () => null,
}));

const edited = { updated_at: "2027-02-01T00:00:00Z" };

beforeEach(() => orderMock.mockResolvedValue({ data: [], error: null }));

describe("AboutPage", () => {
  it("shows every paragraph of the clinic's copy", async () => {
    // The previous site's text is still in the database, but out of date.
    orderMock.mockResolvedValue({
      data: [{ id: "old", heading: "Old text", updated_at: "2026-01-01" }],
      error: null,
    });
    render(await AboutPage());

    for (const section of copy.sections) {
      expect(
        screen.getByRole("heading", { name: section.heading }),
      ).toBeInTheDocument();
      for (const text of section.text) {
        expect(screen.getByText(text)).toBeInTheDocument();
      }
    }
    expect(screen.queryByText("Old text")).not.toBeInTheDocument();
  });

  it("uses sections edited in the admin panel", async () => {
    orderMock.mockResolvedValue({
      data: [
        {
          ...edited,
          id: "1",
          heading: "Our London clinic",
          content: "First block.\n\nSecond block.",
          image_url: "https://example.com/hero.jpg",
        },
        {
          ...edited,
          id: "2",
          heading: "Why us",
          content: "<p>Because we care.</p><script>alert(1)</script>",
          bullet_points: ["Point one"],
        },
      ],
      error: null,
    });
    const { container } = render(await AboutPage());

    expect(
      screen.getByRole("heading", { level: 1, name: "Our London clinic" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Second block.")).toBeInTheDocument();
    expect(screen.getByAltText("Our London clinic")).toHaveAttribute(
      "src",
      "https://example.com/hero.jpg",
    );
    expect(screen.getByText("Because we care.")).toBeInTheDocument();
    expect(screen.getByText("Point one")).toBeInTheDocument();
    expect(container.querySelector("script")).toBeNull();
  });
});

describe("generateMetadata", () => {
  it("keeps the description short enough for search results", async () => {
    orderMock.mockResolvedValue({
      data: [{ ...edited, id: "1", content: "a".repeat(400) }],
      error: null,
    });
    const meta = await generateMetadata();

    expect(meta.title).toContain("About Us");
    expect(meta.description!.length).toBeLessThanOrEqual(160);
    expect(meta.description!.endsWith("…")).toBe(true);
  });
});
