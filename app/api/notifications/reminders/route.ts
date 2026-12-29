import { NextRequest, NextResponse } from "next/server";

import { requireAdminOrCron } from "@/lib/admin-auth";
import { runReminders } from "@/lib/reminders-server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Called every hour by the scheduler; sends whatever is due. */
export async function POST(request: NextRequest) {
  const denied = await requireAdminOrCron(request);

  if (denied) return denied;

  try {
    return NextResponse.json(await runReminders());
  } catch (error) {
    console.error("Reminders failed:", error);

    return NextResponse.json(
      { error: "Failed to send reminders" },
      { status: 500 },
    );
  }
}
