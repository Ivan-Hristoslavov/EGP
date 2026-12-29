import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/admin-auth";
import { supabaseAdmin } from "@/lib/supabase";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin();

  if (denied) return denied;

  try {
    const { id } = await params;

    const body = await request.json();
    const { main_tab_id, slug, name, description, display_order, is_active } =
      body;

    const { data: category, error } = await supabaseAdmin
      .from("service_categories")
      .update({
        ...(main_tab_id && { main_tab_id }),
        ...(slug && { slug }),
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(display_order !== undefined && { display_order }),
        ...(is_active !== undefined && { is_active }),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating category:", error);

      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ category });
  } catch (error) {
    console.error("Unexpected error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin();

  if (denied) return denied;

  try {
    const { id } = await params;

    const { error } = await supabaseAdmin
      .from("service_categories")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting category:", error);

      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unexpected error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
