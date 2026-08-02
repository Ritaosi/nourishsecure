import { NextResponse } from "next/server";
import { geocodeAddress } from "@/lib/geo";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim();

  if (!q) {
    return NextResponse.json({ error: "Missing ?q= search text" }, { status: 400 });
  }

  try {
    const point = await geocodeAddress(q);
    if (!point) {
      return NextResponse.json({ error: "No match found for that location" }, { status: 404 });
    }
    return NextResponse.json(point);
  } catch {
    return NextResponse.json({ error: "Geocoding service unavailable" }, { status: 502 });
  }
}
