import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/admin-auth";
import { isGenuineReview } from "@/lib/public-reviews";
import { supabaseAdmin } from "@/lib/supabase";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const isAdminMode = new URL(request.url).searchParams.get("all") === "1";

  // Unapproved reviews and email addresses are for the admin panel only.
  if (isAdminMode) {
    const denied = await requireAdmin();

    if (denied) return denied;
  }

  try {
    const query = supabaseAdmin
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });
    const { data, error } = isAdminMode
      ? await query
      : await query.eq("is_approved", true);

    if (error) {
      console.error("Error fetching reviews:", error);

      return NextResponse.json(
        { error: "Failed to fetch reviews" },
        { status: 500 },
      );
    }

    const reviews = isAdminMode
      ? data
      : (data ?? [])
          .filter(isGenuineReview)
          .map(({ customer_email: _email, ...review }) => review);

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("Error in reviews GET:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const body = await request.json();

    const { customer_name, customer_email, rating, title, comment } = body;

    if (!customer_name || !rating || !comment) {
      return NextResponse.json(
        {
          error: "Missing required fields: customer_name, rating, comment",
        },
        { status: 400 },
      );
    }

    if (!Number.isInteger(Number(rating)) || rating < 1 || rating > 5) {
      return NextResponse.json(
        {
          error: "Rating must be a whole number from 1 to 5",
        },
        { status: 400 },
      );
    }

    const { data: review, error } = await supabase
      .from("reviews")
      .insert({
        customer_name,
        customer_email,
        rating,
        title,
        comment,
        is_approved: false, // Reviews need approval by default
        is_featured: false,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating review:", error);

      return NextResponse.json(
        { error: "Failed to create review" },
        { status: 500 },
      );
    }

    return NextResponse.json({ review });
  } catch (error) {
    console.error("Error in reviews POST:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
