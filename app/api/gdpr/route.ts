import { NextResponse } from "next/server";

import { getGdprContent } from "@/lib/gdpr-content";

export async function GET() {
  return NextResponse.json({ content: await getGdprContent() });
}
