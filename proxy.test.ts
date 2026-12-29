// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { proxy } from "@/proxy";

const send = (path: string, method: string, cookie = "") =>
  proxy(
    new NextRequest(`https://clinic.test${path}`, {
      method,
      headers: cookie ? { cookie } : {},
    }),
  );

afterEach(() => vi.unstubAllEnvs());

describe("proxy", () => {
  it.each([
    ["/api/bookings", "POST"],
    ["/api/stripe/create-payment-intent", "POST"],
    ["/api/admin/services", "PUT"],
    ["/api/reviews", "POST"],
    ["/unsubscribe", "POST"],
  ])("refuses %s %s on a preview", async (path, method) => {
    vi.stubEnv("VERCEL_ENV", "preview");
    const response = send(path, method, "adminAuth=token");

    expect(response.status).toBe(403);
    expect((await response.json()).error).toContain("preview");
  });

  it("lets a preview read and sign in", () => {
    vi.stubEnv("VERCEL_ENV", "preview");

    expect(send("/api/services", "GET").status).toBe(200);
    expect(send("/api/admin/auth", "POST").status).toBe(200);
  });

  it.each(["production", undefined])(
    "does not touch writes when VERCEL_ENV is %s",
    (environment) => {
      vi.stubEnv("VERCEL_ENV", environment);

      expect(send("/api/bookings", "POST").status).toBe(200);
      expect(send("/api/webhooks/stripe", "POST").status).toBe(200);
    },
  );

  it("still guards the admin", () => {
    expect(send("/admin/dashboard", "GET").status).toBe(307);
    expect(send("/api/admin/services", "GET").status).toBe(401);
    expect(send("/admin/dashboard", "GET", "adminAuth=token").status).toBe(200);
  });
});
