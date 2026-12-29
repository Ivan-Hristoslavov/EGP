import { beforeAll, describe, expect, it, vi } from "vitest";

import { isValidUnsubscribe, unsubscribeUrl } from "./unsubscribe";

beforeAll(() => vi.stubEnv("JWT_SECRET", "test-secret"));

describe("unsubscribe links", () => {
  const token = () =>
    new URL(unsubscribeUrl("https://example.com", "c1")).searchParams.get("t")!;

  it("accepts its own link", () => {
    expect(isValidUnsubscribe("c1", token())).toBe(true);
  });

  it("refuses another client or a made-up token", () => {
    expect(isValidUnsubscribe("c2", token())).toBe(false);
    expect(isValidUnsubscribe("c1", "nonsense")).toBe(false);
  });
});
