const EARTH_RADIUS_MI = 3958.8;

export interface LatLng {
  lat: number;
  lng: number;
}

/** Great-circle distance between two points, in miles. */
export function haversineMiles(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return EARTH_RADIUS_MI * c;
}

export function formatMiles(mi: number): string {
  if (mi < 0.1) return "< 0.1 mi";
  return `${mi.toFixed(mi < 10 ? 1 : 0)} mi`;
}

const US_STATE_ABBREVIATIONS = new Set([
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA",
  "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT",
  "VA", "WA", "WV", "WI", "WY", "DC",
]);

// Nominatim's free-text search badly mis-ranks queries like "Jackson MS" —
// without a comma it reads as a fuzzy name match (e.g. it'll return a school
// called "Jackson Middle School" in an entirely different state) rather than
// the city "Jackson, Mississippi". Inserting the comma before a trailing
// state abbreviation fixes this class of query outright.
function normalizeLocationQuery(query: string): string {
  const match = query.trim().match(/^(.+?)\s+([A-Za-z]{2})$/);
  if (!match) return query;
  const [, place, abbr] = match;
  if (place.includes(",") || !US_STATE_ABBREVIATIONS.has(abbr.toUpperCase())) return query;
  return `${place}, ${abbr.toUpperCase()}`;
}

interface NominatimResult {
  lat: string;
  lon: string;
  category?: string;
}

// Prefer an actual place/administrative-boundary/postcode match over a
// same-named point of interest (a school, shop, etc.) when both are present.
const LOW_PRIORITY_CATEGORIES = new Set(["amenity", "shop", "tourism", "leisure", "office"]);

function pickBestResult(results: NominatimResult[]): NominatimResult | null {
  if (!results.length) return null;
  const preferred = results.find((r) => !LOW_PRIORITY_CATEGORIES.has(r.category ?? ""));
  return preferred ?? results[0];
}

/** Geocodes a free-text address/ZIP using OpenStreetMap Nominatim (no API key required). */
export async function geocodeAddress(query: string): Promise<LatLng | null> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", normalizeLocationQuery(query));
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "5");
  url.searchParams.set("countrycodes", "us");

  const res = await fetch(url, {
    headers: {
      // Nominatim's usage policy requires an identifying User-Agent/Referer.
      "User-Agent": "NourishSecure/1.0 (community food-access app)",
      "Accept-Language": "en",
    },
    next: { revalidate: 60 * 60 },
  });

  if (!res.ok) return null;
  const results = (await res.json()) as NominatimResult[];
  const best = pickBestResult(results);
  if (!best) return null;

  return { lat: parseFloat(best.lat), lng: parseFloat(best.lon) };
}
