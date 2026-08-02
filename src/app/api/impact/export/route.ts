import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function toCsvRow(cells: (string | number | null)[]) {
  return cells
    .map((c) => {
      const s = c == null ? "" : String(c);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    })
    .join(",");
}

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("donations")
    .select("created_at, food_type, category, quantity_label, quantity_lbs, status, pickup_address")
    .neq("status", "expired")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const header = toCsvRow([
    "Date",
    "Food type",
    "Category",
    "Quantity",
    "Weight (lbs)",
    "Status",
    "Pickup address",
  ]);
  const rows = (data ?? []).map((d) =>
    toCsvRow([d.created_at, d.food_type, d.category, d.quantity_label, d.quantity_lbs, d.status, d.pickup_address])
  );
  const csv = [header, ...rows].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nourishsecure-impact-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
