import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/admin-auth";
import { parseRule } from "@/lib/reminders";
import { supabaseAdmin } from "@/lib/supabase";

const failed = (message: string, status = 500) =>
  NextResponse.json({ error: message }, { status });

export async function GET() {
  const denied = await requireAdmin();

  if (denied) return denied;

  const [rules, log, services] = await Promise.all([
    supabaseAdmin.from("reminder_rules").select("*").order("created_at"),
    supabaseAdmin
      .from("reminder_log")
      .select(
        "id, rule_id, status, created_at, sent_at, bookings(customer_name, service)",
      )
      .order("created_at", { ascending: false })
      .limit(20),
    supabaseAdmin
      .from("services")
      .select("name")
      .eq("is_active", true)
      .order("name"),
  ]);

  // The tables arrive with the launch script; until then the page explains it.
  if (rules.error || log.error) {
    const missing = ["42P01", "PGRST205"].includes(
      (rules.error ?? log.error)!.code,
    );

    return missing
      ? NextResponse.json({ ready: false, rules: [], log: [], services: [] })
      : failed("Could not load the reminders");
  }

  return NextResponse.json({
    ready: true,
    rules: rules.data,
    log: log.data,
    services: (services.data ?? [])
      .map((service) => service.name)
      .filter((name, index, all) => all.indexOf(name) === index),
  });
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();

  if (denied) return denied;

  const parsed = parseRule(await request.json().catch(() => null));

  if ("error" in parsed) return failed(parsed.error, 400);

  const { data, error } = await supabaseAdmin
    .from("reminder_rules")
    .insert(parsed.rule)
    .select()
    .single();

  return error
    ? failed("Could not save the reminder")
    : NextResponse.json({ rule: data });
}

export async function PUT(request: NextRequest) {
  const denied = await requireAdmin();

  if (denied) return denied;

  const body = await request.json().catch(() => null);
  const parsed = parseRule(body);

  if ("error" in parsed) return failed(parsed.error, 400);
  if (typeof body.id !== "string") return failed("Missing reminder", 400);

  const { data, error } = await supabaseAdmin
    .from("reminder_rules")
    .update({ ...parsed.rule, updated_at: new Date().toISOString() })
    .eq("id", body.id)
    .select()
    .single();

  return error
    ? failed("Could not save the reminder")
    : NextResponse.json({ rule: data });
}

export async function DELETE(request: NextRequest) {
  const denied = await requireAdmin();

  if (denied) return denied;

  const id = request.nextUrl.searchParams.get("id");

  if (!id) return failed("Missing reminder", 400);

  const { error } = await supabaseAdmin
    .from("reminder_rules")
    .delete()
    .eq("id", id);

  return error
    ? failed("Could not delete the reminder")
    : NextResponse.json({ success: true });
}
