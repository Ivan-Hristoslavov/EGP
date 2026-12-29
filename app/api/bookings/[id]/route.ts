import { NextRequest, NextResponse } from "next/server";

import { supabase, supabaseAdmin } from "../../../../lib/supabase";

import { requireAdmin } from "@/lib/admin-auth";
import { slotNeedsRecheck } from "@/lib/booking-availability";
import { assertSlotFree } from "@/lib/booking-conflicts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** What the confirmation page shows; nothing that identifies the client. */
const PUBLIC_FIELDS =
  "id, booking_number, service, date, time, status, amount, total_amount, amount_paid, remaining_amount, payment_type, notes, team_member_id, service_duration_minutes";

/**
 * GET - one booking. Public because clients land on the confirmation page
 * without an account, so it answers only to the unguessable id (booking numbers
 * run in sequence) and leaves personal details to signed-in admins.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!UUID.test(id)) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const isAdmin = (await requireAdmin()) === null;
  const { data, error } = await supabaseAdmin
    .from("bookings")
    .select(isAdmin ? "*" : PUBLIC_FIELDS)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Error fetching booking:", error);

    return NextResponse.json(
      { error: "Failed to fetch booking" },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const { notes, ...booking } = data as unknown as Record<string, unknown>;
  const { data: team } = booking.team_member_id
    ? await supabaseAdmin
        .from("team")
        .select("id, name, role")
        .eq("id", booking.team_member_id)
        .maybeSingle()
    : { data: null };

  return NextResponse.json({
    booking: {
      ...booking,
      ...(isAdmin ? { notes } : {}),
      team,
      has_conflict: String(notes ?? "").includes("CONFLICT"),
    },
  });
}

// PATCH - Update booking by ID (admin only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin();

  if (denied) return denied;

  const { id } = await params;

  try {
    const body = await request.json();

    console.log("PATCH request for booking ID:", id);
    console.log("Update body:", body);

    // First, let's try to fetch the booking to see if it exists
    const { data: existingBooking, error: fetchError } = await supabaseAdmin
      .from("bookings")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError) {
      console.error("Error fetching booking:", fetchError);

      return NextResponse.json(
        { error: "Booking not found", details: fetchError },
        { status: 404 },
      );
    }

    console.log("Existing booking found:", existingBooking);

    // Only re-check when the edit changes what the booking occupies.
    const recheck = slotNeedsRecheck(existingBooking, body);

    if (recheck.needed) {
      const slotCheck = await assertSlotFree({
        date: recheck.effective.date.slice(0, 10),
        time: recheck.effective.time,
        durationMinutes: recheck.effective.service_duration_minutes,
        teamMemberId: recheck.effective.team_member_id,
        excludeBookingId: id,
      });

      if (!slotCheck.ok) {
        return NextResponse.json(
          { error: slotCheck.adminMessage, code: "SLOT_TAKEN" },
          { status: 409 },
        );
      }
    }

    const { data: booking, error } = await supabaseAdmin
      .from("bookings")
      .update(body)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating booking:", error);

      return NextResponse.json(
        { error: "Failed to update booking", details: error },
        { status: 500 },
      );
    }

    if (!booking) {
      console.error("No booking returned after update");

      return NextResponse.json(
        { error: "Booking not found after update" },
        { status: 404 },
      );
    }

    console.log("Update successful:", booking);

    return NextResponse.json({ booking });
  } catch (error) {
    console.error("Unexpected error:", error);

    return NextResponse.json(
      { error: "Internal server error", details: error },
      { status: 500 },
    );
  }
}

// PUT - Update booking by ID (alias for PATCH)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return PATCH(request, { params });
}

// DELETE - Delete booking by ID (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin();

  if (denied) return denied;

  const { id } = await params;

  try {
    const { error } = await supabase.from("bookings").delete().eq("id", id);

    if (error) {
      console.error("Error deleting booking:", error);

      return NextResponse.json(
        { error: "Failed to delete booking" },
        { status: 500 },
      );
    }

    return NextResponse.json({ message: "Booking deleted successfully" });
  } catch (error) {
    console.error("Unexpected error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
