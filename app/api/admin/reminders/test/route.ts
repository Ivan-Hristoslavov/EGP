import { NextRequest, NextResponse } from "next/server";

import { siteConfig } from "@/config/site";
import { requireAdmin } from "@/lib/admin-auth";
import { getAdminContactInfo } from "@/lib/admin-profile";
import { parseRule, renderReminder } from "@/lib/reminders";
import { SAMPLE_VALUES } from "@/lib/reminder-samples";
import { sendEmail } from "@/lib/smtp-mail";

/** Sends the reminder, with example details, to the clinic's own address. */
export async function POST(request: NextRequest) {
  const denied = await requireAdmin();

  if (denied) return denied;

  const parsed = parseRule(await request.json().catch(() => null));

  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const contact = await getAdminContactInfo();
    const email = renderReminder(
      parsed.rule,
      { ...SAMPLE_VALUES, phone: contact.phone },
      {
        siteUrl: siteConfig.url,
        email: contact.email,
        unsubscribeUrl: parsed.rule.is_marketing
          ? `${siteConfig.url}/unsubscribe`
          : undefined,
      },
    );

    await sendEmail({ to: contact.email, ...email });

    return NextResponse.json({ to: contact.email });
  } catch (error) {
    console.error("Reminder test failed:", error);

    return NextResponse.json(
      { error: "The test email could not be sent" },
      { status: 500 },
    );
  }
}
