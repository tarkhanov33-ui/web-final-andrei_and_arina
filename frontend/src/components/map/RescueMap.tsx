"use client";
// ============================================================================
// WHY THIS COMPONENT MUST HAVE 'use client' — THIS IS THE CANONICAL CASE:
//
// Leaflet (the mapping library `react-leaflet` wraps) reads and manipulates
// the browser `window` and `document` objects directly the moment it
// initializes — it measures the container element's real pixel dimensions,
// attaches mouse/touch event listeners, and creates DOM nodes for tiles
// and markers imperatively. NONE of that exists during server-side
// rendering: Next.js Server Components render on the SERVER, in a Node.js
// process that has no `window`, no `document`, no browser DOM at all.
//
// WHAT HAPPENS IF WE REMOVE 'use client' HERE: Next.js would attempt to
// render this component on the server. The moment Leaflet's code runs and
// tries to access `window` or measure a DOM element, it throws
// `ReferenceError: window is not defined` — a full server-side crash. This
// is the single most common real-world reason a beginner's first Next.js +
// Leaflet integration fails outright.
//
// THE FIX BEYOND JUST 'use client': even with 'use client', Next.js still
// pre-renders client components once on the server for the initial HTML.
// To fully avoid Leaflet code running during that server pass too, this
// component is imported using `next/dynamic` with `{ ssr: false }` where
// it's USED (see dashboard/page.tsx) — 'use client' marks WHERE code is
// allowed to touch the browser; `{ ssr: false }` controls WHEN it first runs.
// ============================================================================
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// WHY WE MANUALLY REDEFINE THE DEFAULT MARKER ICON: Leaflet's default marker
// image paths are built for a plain webpack/CRA setup and break under
// Next.js's asset bundling. Without this fix, every marker would render as a
// broken image icon instead of a pin.
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const incidentIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [30, 49],
  iconAnchor: [15, 49],
  className: "hue-rotate-[300deg]", // Visually distinguishes the SOS marker.
});

interface CandidatePoint {
  loraId: string;
  deviceType: string;
  location: { lat: number; lng: number };
  batteryLevel: number;
  distanceMeters: number;
  lastSeenAt: string;
  score: number;
  routedPath: { lat: number; lng: number }[] | null;
}

// "how long ago" in Hebrew, from an ISO timestamp (spec req #9: show the
// last-transmission time).
function timeAgoHe(iso: string): string {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "עכשיו";
  if (minutes < 60) return `לפני ${minutes} דק׳`;
  const hours = Math.round(minutes / 60);
  return `לפני ${hours} ש׳`;
}

interface RescueMapProps {
  incident: { lat: number; lng: number } | null;
  candidates: CandidatePoint[];
}

// Default center: Ramat Gan, used before any SOS has been triggered.
const DEFAULT_CENTER: [number, number] = [32.075, 34.815];

export function RescueMap({ incident, candidates }: RescueMapProps) {
  const center: [number, number] = incident ? [incident.lat, incident.lng] : DEFAULT_CENTER;

  return (
    <MapContainer center={center} zoom={14} scrollWheelZoom className="h-full w-full">
      {/* WHY OpenStreetMap TILES (not Mapbox/Google): no API key required —
          one less external dependency that could fail during a live defense
          demo, consistent with the mock routing engine on the backend. */}
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {incident && (
        <Marker position={[incident.lat, incident.lng]} icon={incidentIcon}>
          <Popup>
            <span className="font-mono text-xs">מקור אות המצוקה (SOS)</span>
          </Popup>
        </Marker>
      )}

      {candidates.map((candidate) => (
        <Marker
          key={candidate.loraId}
          position={[candidate.location.lat, candidate.location.lng]}
          icon={defaultIcon}
        >
          <Popup>
            <div dir="rtl" className="text-xs leading-5">
              <p className="font-mono">{candidate.loraId}</p>
              <p>{candidate.deviceType === "gateway" ? "שער (Gateway)" : "דפיברילטור"}</p>
              <p>מרחק: {candidate.distanceMeters} מ׳</p>
              <p>סוללה: {candidate.batteryLevel}%</p>
              <p>שידור אחרון: {timeAgoHe(candidate.lastSeenAt)}</p>
              <p>ציון התאמה: {candidate.score.toFixed(2)}</p>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Draw the routing engine's calculated path for every candidate that
          received one (the top-N scored candidates). */}
      {candidates
        .filter((c) => c.routedPath && c.routedPath.length > 0)
        .map((candidate) => (
          <Polyline
            key={`route-${candidate.loraId}`}
            positions={candidate.routedPath!.map((p) => [p.lat, p.lng])}
            pathOptions={{ color: "#14B8A6", weight: 3, dashArray: "6 6" }}
          />
        ))}
    </MapContainer>
  );
}
