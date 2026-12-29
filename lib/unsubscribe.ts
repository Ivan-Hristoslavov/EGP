import { createHmac, timingSafeEqual } from "node:crypto";

import { getJwtSecret } from "@/lib/jwt-secret";

const sign = (customerId: string) =>
  createHmac("sha256", getJwtSecret())
    .update(`unsubscribe:${customerId}`)
    .digest("base64url");

export function unsubscribeUrl(siteUrl: string, customerId: string): string {
  return `${siteUrl}/unsubscribe?c=${encodeURIComponent(customerId)}&t=${sign(customerId)}`;
}

export function isValidUnsubscribe(customerId: string, token: string): boolean {
  const expected = Buffer.from(sign(customerId));
  const given = Buffer.from(token);

  return expected.length === given.length && timingSafeEqual(expected, given);
}
