#!/usr/bin/env node
// Pulls real farmers market listings from the USDA Local Food Portal API
// (https://www.usdalocalfoodportal.com/) for one search point per state
// (two or three for the largest states) and writes a SQL file of INSERT
// statements you can run in the Supabase SQL editor.
//
// Usage: USDA_API_KEY=xxxxx node scripts/import-farmers-markets.mjs

import { writeFileSync } from "node:fs";
import { QUERY_POINTS } from "./us-query-points.mjs";

const API_KEY = process.env.USDA_API_KEY;
if (!API_KEY) {
  console.error("Set USDA_API_KEY, e.g.: USDA_API_KEY=xxxxx node scripts/import-farmers-markets.mjs");
  process.exit(1);
}

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const REFERER = "https://www.usdalocalfoodportal.com/";
const RADIUS_MI = 90;
const MAX_PER_QUERY = 18;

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
