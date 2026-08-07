#!/usr/bin/env node
// Pulls real supermarket/grocery-store locations from OpenStreetMap's free
// Overpass API (shop=supermarket nodes/ways) for one search point per state
// (extras for the largest states) and writes a SQL file of INSERT
// statements you can run in the Supabase SQL editor.
//
// No API key needed. Usage: node scripts/import-supermarkets.mjs

import { writeFileSync } from "node:fs";
import { QUERY_POINTS } from "./us-query-points.mjs";

// overpass-api.de (the canonical instance) was timing out during testing;
// this mirror responded reliably. Swap if it ever goes down.
const OVERPASS_URL = "https://lz4.overpass-api.de/api/interpreter";
const UA = "NourishSecure/1.0 (community food-access app; contact: none) Node.js import script";
const RADIUS_M = 40000; // ~25 miles
const MAX_PER_QUERY = 25;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function sqlEscape(value) {
  if (value == null) return "null";
  return `'${String(value).replace(/'/g, "''")}'`;
}

function haversineMiles(lat1, lng1, lat2, lng2) {
  const R = 3958.8;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function cleanPhone(phone) {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return phone;
}

function buildAddress(tags) {
  const line = [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
  const cityState = [tags["addr:city"], tags["addr:state"]].filter(Boolean).join(", ");
  const parts = [line, cityState, tags["addr:postcode"]].filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

async function fetchSupermarkets(lat, lng) {
  const query = `[out:json][timeout:60];(node["shop"="supermarket"](around:${RADIUS_M},${lat},${lng});way["shop"="supermarket"](around:${RADIUS_M},${lat},${lng}););out center;`;

  const MAX_ATTEMPTS = 5;
  let res;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    res = await fetch(OVERPASS_URL, {
      method: "POST",
      headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded" },
      body: `data=${encodeURIComponent(query)}`,
    });
    if (res.ok) break;
    if (attempt === MAX_ATTEMPTS) {
      console.warn(`  ! HTTP ${res.status} (gave up after ${MAX_ATTEMPTS} attempts)`);
      return [];
    }
    const backoffMs = 5000 * attempt; // 5s, 10s, 15s, 20s
    console.warn(`  ! HTTP ${res.status}, retrying in ${backoffMs / 1000}s (attempt ${attempt}/${MAX_ATTEMPTS})...`);
    await sleep(backoffMs);
  }
  const body = await res.json();
  const elements = body.elements ?? [];

  return elements
    .map((el) => {
      const elLat = el.lat ?? el.center?.lat;
      const elLng = el.lon ?? el.center?.lon;
      return { ...el, _lat: elLat, _lng: elLng };
    })
    .filter((el) => el._lat != null && el._lng != null && el.tags?.name)
    .map((el) => ({ ...el, _distance: haversineMiles(lat, lng, el._lat, el._lng) }))
    .sort((a, b) => a._distance - b._distance)
    .slice(0, MAX_PER_QUERY);
}

async function main() {
  const byId = new Map();

  for (const [state, city, lat, lng] of QUERY_POINTS) {
    process.stdout.write(`Fetching near ${city}, ${state}... `);
    try {
      const stores = await fetchSupermarkets(lat, lng);
      let added = 0;
      for (const s of stores) {
        const key = `${s.type}-${s.id}`;
        if (!byId.has(key)) {
          byId.set(key, s);
          added++;
        }
      }
      console.log(`${stores.length} results, ${added} new`);
    } catch (err) {
      console.log(`failed: ${err.message}`);
    }
    await sleep(1500); // Overpass's public instances ask for restraint between queries
  }

  const rows = [...byId.values()];
  console.log(`\nTotal unique supermarkets: ${rows.length}`);

  const values = [];
  let skippedNoAddress = 0;

  for (const s of rows) {
    const tags = s.tags ?? {};
    const name = tags.name.trim();
    const address = buildAddress(tags);
    if (!address) {
      skippedNoAddress++;
      continue;
    }
    const locTags = ["Grocery"];
    if (tags.organic === "yes") locTags.push("Organic");
    const tagsSql = `array[${locTags.map(sqlEscape).join(",")}]`;
    const phone = cleanPhone(tags.phone ?? tags["contact:phone"]);
    const website = tags.website ?? tags["contact:website"] ?? null;
    const hours = tags.opening_hours ?? null;

    values.push(
      `  (${sqlEscape(name)}, 'market', ${sqlEscape(address)}, ${sqlEscape(hours)}, ${s._lat}, ${s._lng}, null, ${tagsSql}, ${sqlEscape(phone)}, ${sqlEscape(website)})`
    );
  }

  console.log(`Skipped ${skippedNoAddress} with no usable address.`);

  const sql = `-- Real supermarket/grocery-store data from OpenStreetMap (Overpass API,
-- https://overpass-api.de/), generated ${new Date().toISOString()}.
-- ${values.length} stores across all 50 states + DC. Community-sourced data
-- (OSM) -- coverage is good in most US metros but not guaranteed complete.

insert into public.locations (name, category, address, hours, lat, lng, image_url, tags, phone, website) values
${values.join(",\n")}
on conflict do nothing;
`;

  writeFileSync(new URL("../supabase/seed_supermarkets.sql", import.meta.url), sql);
  console.log(`Wrote supabase/seed_supermarkets.sql (${values.length} rows)`);
}

main();
