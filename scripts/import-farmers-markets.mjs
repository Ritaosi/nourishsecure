#!/usr/bin/env node
// Pulls real farmers market listings from the USDA Local Food Portal API
// (https://www.usdalocalfoodportal.com/) for one search point per state
// (two or three for the largest states) and writes a SQL file of INSERT
// statements you can run in the Supabase SQL editor.
//
// Usage: USDA_API_KEY=xxxxx node scripts/import-farmers-markets.mjs

import { writeFileSync } from "node:fs";

const API_KEY = process.env.USDA_API_KEY;
if (!API_KEY) {
  console.error("Set USDA_API_KEY, e.g.: USDA_API_KEY=xxxxx node scripts/import-farmers-markets.mjs");
  process.exit(1);
}

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const REFERER = "https://www.usdalocalfoodportal.com/";
const RADIUS_MI = 90;
const MAX_PER_QUERY = 18;

// One search center per state (largest metro), extra centers for the biggest
// states so coverage isn't just one corner of the state.
const QUERY_POINTS = [
  ["AL", "Birmingham", 33.5207, -86.8025],
  ["AK", "Anchorage", 61.2181, -149.9003],
  ["AZ", "Phoenix", 33.4484, -112.074],
  ["AR", "Little Rock", 34.7465, -92.2896],
  ["CA", "Los Angeles", 34.0522, -118.2437],
  ["CA", "San Francisco", 37.7749, -122.4194],
  ["CO", "Denver", 39.7392, -104.9903],
  ["CT", "Hartford", 41.7658, -72.6734],
  ["DE", "Wilmington", 39.7447, -75.5484],
  ["FL", "Miami", 25.7617, -80.1918],
  ["FL", "Orlando", 28.5383, -81.3792],
  ["GA", "Atlanta", 33.749, -84.388],
  ["HI", "Honolulu", 21.3069, -157.8583],
  ["ID", "Boise", 43.615, -116.2023],
  ["IL", "Chicago", 41.8781, -87.6298],
  ["IN", "Indianapolis", 39.7684, -86.1581],
  ["IA", "Des Moines", 41.5868, -93.625],
  ["KS", "Wichita", 37.6872, -97.3301],
  ["KY", "Louisville", 38.2527, -85.7585],
  ["LA", "New Orleans", 29.9511, -90.0715],
  ["ME", "Portland", 43.6591, -70.2568],
  ["MD", "Baltimore", 39.2904, -76.6122],
  ["MA", "Boston", 42.3601, -71.0589],
  ["MI", "Detroit", 42.3314, -83.0458],
  ["MN", "Minneapolis", 44.9778, -93.265],
  ["MS", "Jackson", 32.2988, -90.1848],
  ["MO", "St. Louis", 38.627, -90.1994],
  ["MO", "Kansas City", 39.0997, -94.5786],
  ["MT", "Billings", 45.7833, -108.5007],
  ["NE", "Omaha", 41.2565, -95.9345],
  ["NV", "Las Vegas", 36.1699, -115.1398],
  ["NH", "Manchester", 42.9956, -71.4548],
  ["NJ", "Newark", 40.7357, -74.1724],
  ["NM", "Albuquerque", 35.0844, -106.6504],
  ["NY", "New York", 40.7128, -74.006],
  ["NY", "Buffalo", 42.8864, -78.8784],
  ["NC", "Charlotte", 35.2271, -80.8431],
  ["ND", "Fargo", 46.8772, -96.7898],
  ["OH", "Columbus", 39.9612, -82.9988],
  ["OK", "Oklahoma City", 35.4676, -97.5164],
  ["OR", "Portland", 45.5152, -122.6784],
  ["PA", "Philadelphia", 39.9526, -75.1652],
  ["PA", "Pittsburgh", 40.4406, -79.9959],
  ["RI", "Providence", 41.824, -71.4128],
  ["SC", "Columbia", 34.0007, -81.0348],
  ["SD", "Sioux Falls", 43.5446, -96.7311],
  ["TN", "Nashville", 36.1627, -86.7816],
  ["TX", "Houston", 29.7604, -95.3698],
  ["TX", "Dallas", 32.7767, -96.797],
  ["TX", "Austin", 30.2672, -97.7431],
  ["UT", "Salt Lake City", 40.7608, -111.891],
  ["VT", "Burlington", 44.4759, -73.2121],
  ["VA", "Virginia Beach", 36.8529, -75.978],
  ["WA", "Seattle", 47.6062, -122.3321],
  ["WV", "Charleston", 38.3498, -81.6326],
  ["WI", "Milwaukee", 43.0389, -87.9065],
  ["WY", "Cheyenne", 41.14, -104.8202],
  ["DC", "Washington", 38.9072, -77.0369],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function sqlEscape(value) {
  if (value == null) return "null";
  return `'${String(value).replace(/'/g, "''")}'`;
}

function parseProducts(briefDesc) {
  if (!briefDesc) return [];
  const match = briefDesc.match(/Available Products:\s*([^<]*)/i);
  if (!match) return [];
  return match[1]
    .split(";")
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 3);
}

function cleanPhone(phone) {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return phone;
}

function cleanWebsite(url) {
  if (!url) return null;
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

async function fetchMarkets(lat, lng) {
  const url = `https://www.usdalocalfoodportal.com/api/farmersmarket/?apikey=${API_KEY}&x=${lng}&y=${lat}&radius=${RADIUS_MI}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": UA, Referer: REFERER },
  });
  if (!res.ok) {
    console.warn(`  ! HTTP ${res.status} for ${lat},${lng}`);
    return [];
  }
  const body = await res.json();
  const items = Array.isArray(body) ? body : (body.data ?? []);
  return items
    .map((it) => ({ ...it, distance: parseFloat(it.distance ?? "0") }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, MAX_PER_QUERY);
}

async function main() {
  const byId = new Map();

  for (const [state, city, lat, lng] of QUERY_POINTS) {
    process.stdout.write(`Fetching near ${city}, ${state}... `);
    try {
      const markets = await fetchMarkets(lat, lng);
      let added = 0;
      for (const m of markets) {
        const x = parseFloat(m.location_x);
        const y = parseFloat(m.location_y);
        if (!m.listing_id || !m.listing_name || Number.isNaN(x) || Number.isNaN(y)) continue;
        if (!byId.has(m.listing_id)) {
          byId.set(m.listing_id, m);
          added++;
        }
      }
      console.log(`${markets.length} results, ${added} new`);
    } catch (err) {
      console.log(`failed: ${err.message}`);
    }
    await sleep(400);
  }

  const rows = [...byId.values()];
  console.log(`\nTotal unique markets: ${rows.length}`);

  const values = rows.map((m) => {
    const name = m.listing_name.trim();
    const address = (m.location_address ?? [m.location_street, m.location_city, m.location_state, m.location_zipcode].filter(Boolean).join(", ")).trim();
    const lat = parseFloat(m.location_y);
    const lng = parseFloat(m.location_x);
    const tags = parseProducts(m.brief_desc);
    const phone = cleanPhone(m.contact_phone);
    const website = cleanWebsite(m.media_website);
    const tagsSql = tags.length ? `array[${tags.map(sqlEscape).join(",")}]` : "array[]::text[]";

    return `  (${sqlEscape(name)}, 'market', ${sqlEscape(address)}, null, ${lat}, ${lng}, null, ${tagsSql}, ${sqlEscape(phone)}, ${sqlEscape(website)})`;
  });

  const sql = `-- Real farmers market data imported from the USDA Local Food Portal
-- (https://www.usdalocalfoodportal.com/), generated ${new Date().toISOString()}.
-- ${rows.length} markets across all 50 states + DC.
--
-- Optional: clear out the placeholder demo locations first so real and fake
-- entries never get mixed in a food-assistance tool:
-- delete from public.locations where category in ('pantry','kitchen','garden');

insert into public.locations (name, category, address, hours, lat, lng, image_url, tags, phone, website) values
${values.join(",\n")}
on conflict do nothing;
`;

  writeFileSync(new URL("../supabase/seed_farmers_markets.sql", import.meta.url), sql);
  console.log(`Wrote supabase/seed_farmers_markets.sql (${rows.length} rows)`);
}

main();
