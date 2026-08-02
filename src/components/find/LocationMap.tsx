"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import type { LatLng } from "@/lib/geo";
import { formatMiles } from "@/lib/geo";
import type { LocationWithDistance } from "@/lib/locations";

function pinIcon(kind: "you" | "place", label?: string) {
  const html =
    kind === "you"
      ? `<span style="display:block;width:16px;height:16px;border-radius:50%;background:#6ea8ff;border:3px solid #0c1811;box-shadow:0 0 0 6px rgba(110,168,255,.22)"></span>`
      : `<span style="display:grid;place-items:center;width:28px;height:28px;border-radius:50% 50% 50% 0;background:#a7d8b4;border:2px solid #0c1811;transform:rotate(45deg);box-shadow:0 3px 8px rgba(0,0,0,.5)">
           <span style="transform:rotate(-45deg);font:700 11px/1 var(--font-sans,sans-serif);color:#0d2016">${label ?? ""}</span>
         </span>`;

  return L.divIcon({
    html,
    className: "",
    iconSize: kind === "you" ? [16, 16] : [28, 28],
    iconAnchor: kind === "you" ? [8, 8] : [14, 28],
    popupAnchor: [0, -26],
  });
}

function FitBounds({ points }: { points: LatLng[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 13);
      return;
    }
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [32, 32] });
  }, [map, points]);
  return null;
}

export function LocationMap({
  center,
  locations,
}: {
  center: LatLng | null;
  locations: LocationWithDistance[];
}) {
  const fallback = center ?? (locations[0] ? { lat: locations[0].lat, lng: locations[0].lng } : { lat: 32.2988, lng: -90.1848 });
  const boundPoints = [
    ...(center ? [center] : []),
    ...locations.map((l) => ({ lat: l.lat, lng: l.lng })),
  ];

  return (
    <MapContainer
      center={[fallback.lat, fallback.lng]}
      zoom={12}
      scrollWheelZoom
      className="h-full w-full rounded-2xl"
      style={{ background: "#0e1e15" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds points={boundPoints} />
      {center && (
        <Marker position={[center.lat, center.lng]} icon={pinIcon("you")}>
          <Popup>You are here</Popup>
        </Marker>
      )}
      {locations.map((loc, i) => (
        <Marker key={loc.id} position={[loc.lat, loc.lng]} icon={pinIcon("place", String(i + 1))}>
          <Popup>
            <strong>{loc.name}</strong>
            <br />
            {loc.address}
            {loc.distanceMi != null && (
              <>
                <br />
                {formatMiles(loc.distanceMi)} away
              </>
            )}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
