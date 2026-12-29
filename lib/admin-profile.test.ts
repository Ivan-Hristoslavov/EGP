import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase", () => ({ supabaseAdmin: {} }));

import { toPublicProfile, type AdminProfile } from "./admin-profile";

describe("toPublicProfile", () => {
  it("keeps contact details and drops everything private", () => {
    const row = {
      id: "1",
      phone: "07000 000000",
      company_name: "Clinic",
      password: "$2b$12$hash",
      account_number: "12345678",
      sort_code: "00-00-00",
    } as unknown as AdminProfile;
    const result = toPublicProfile(row)!;

    expect(result.phone).toBe("07000 000000");
    expect(result).not.toHaveProperty("password");
    expect(result).not.toHaveProperty("account_number");
    expect(result).not.toHaveProperty("sort_code");
  });

  it("passes through a missing profile", () => {
    expect(toPublicProfile(null)).toBeNull();
  });
});
