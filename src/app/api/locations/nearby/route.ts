import { NextResponse } from "next/server";
import { getNearbyLocations } from "@/lib/locations";
import type { LocationCategory } from "@/lib/database.types";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const lat = parseFloat(params.get("lat") ?? "");
  const lng = parseFloat(params.get("lng") ?? "");
  const category = params.get("category") as LocationCategory | "all" | null;
  const radiusParam = params.get("radius");
  const radius = radiusParam ? parseFloat(radiusParam) : null;

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return NextResponse.json({ error: "lat and lng query params are required" }, { status: 400 });
  }

  try {
    const locations = await getNearbyLocations(
      { lat, lng },
      { category: category ?? "all", radiusMi: radius }
    );
    return NextResponse.json({ locations });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
