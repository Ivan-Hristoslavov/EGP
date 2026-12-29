import { siteConfig } from "@/config/site";
import { supabaseAdmin } from "@/lib/supabase";

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  business_email: string;
  phone: string;
  company_name: string;
  company_address: string;
  account_number?: string;
  sort_code?: string;
  privacy_policy?: string;
  whatsapp?: string;
  how_to_find_us?: string;
  how_to_reach_us?: string;
  transport_options?: any;
  nearby_landmarks?: any;
  google_maps_address?: string;
  created_at: string;
  updated_at: string;
}

export async function getAdminProfile(): Promise<AdminProfile | null> {
  try {
    // Use service-role for stable server-side reads on public pages as well.
    // Also avoid `.single()` so we don't fail if historical duplicate rows exist.
    const { data: profiles, error } = await supabaseAdmin
      .from("admin_profile")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1);

    if (error) {
      console.error("Error fetching admin profile:", error);

      return null;
    }

    return (profiles?.[0] as AdminProfile) || null;
  } catch (error) {
    console.error("Error in getAdminProfile:", error);

    return null;
  }
}

/** Columns that may leave the server on public pages. */
const PUBLIC_PROFILE_FIELDS = [
  "id",
  "name",
  "email",
  "business_email",
  "phone",
  "whatsapp",
  "company_name",
  "company_address",
  "google_maps_address",
  "how_to_find_us",
  "how_to_reach_us",
  "transport_options",
  "nearby_landmarks",
  "created_at",
  "updated_at",
] as const satisfies ReadonlyArray<keyof AdminProfile>;

/** The part of the profile that client components may receive. */
export function toPublicProfile(
  profile: AdminProfile | null,
): AdminProfile | null {
  if (!profile) return null;

  return Object.fromEntries(
    PUBLIC_PROFILE_FIELDS.map((field) => [field, profile[field] ?? null]),
  ) as unknown as AdminProfile;
}

export interface AdminContactInfo {
  phone: string;
  email: string;
}

/**
 * Get contact info from admin_profile for use in emails and API routes.
 * Falls back to env vars when DB values are missing.
 */
export async function getAdminContactInfo(): Promise<AdminContactInfo> {
  try {
    const { data: profile } = await supabaseAdmin
      .from("admin_profile")
      .select("phone, business_email")
      .single();

    return {
      phone:
        profile?.phone ||
        process.env.NEXT_PUBLIC_PHONE_NUMBER ||
        siteConfig.contact.phone,
      email:
        profile?.business_email ||
        process.env.ADMIN_EMAIL ||
        process.env.NEXT_PUBLIC_BUSINESS_EMAIL ||
        siteConfig.contact.email,
    };
  } catch (error) {
    console.warn("Error fetching admin contact info:", error);

    return {
      phone: process.env.NEXT_PUBLIC_PHONE_NUMBER || siteConfig.contact.phone,
      email:
        process.env.ADMIN_EMAIL ||
        process.env.NEXT_PUBLIC_BUSINESS_EMAIL ||
        siteConfig.contact.email,
    };
  }
}
