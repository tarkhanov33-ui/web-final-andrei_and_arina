// ============================================================================
// THE HEART OF THE SYSTEM: the cross-database ("polyglot") join + scoring.
//
// Step 1  Geospatial query in MongoDB  — find telemetry within radius.
// Step 2  APPLICATION-LEVEL JOIN         — enrich with Postgres device/owner.
// Step 3  Score every candidate.
// Step 4  Route the top N via Dijkstra.
// ============================================================================
import { prisma } from "../config/db";
import { env } from "../config/env";
import { DeviceTelemetryModel } from "../models/DeviceTelemetry";
import { computeRoute, LatLng } from "./routing.engine";

// Only the closest handful get a full routed path — routing every candidate
// would be wasteful and would clutter the map.
const MAX_ROUTED_CANDIDATES = 3;
// Search radius for "nearby" devices (metres) — configurable via SIM_RADIUS_METERS.
const SEARCH_RADIUS_METERS = env.simRadiusMeters;

export interface SosCandidate {
  loraId: string;
  deviceType: string;
  ownerFirstName: string | null;
  location: LatLng;
  batteryLevel: number;
  // Straight-line distance from the incident (metres) — shown on the map.
  distanceMeters: number;
  // ISO timestamp of the device's last LoRa transmission (spec req #9: the UI
  // shows the last-transmission time alongside the location).
  lastSeenAt: string;
  score: number;
  routedPath: LatLng[] | null;
}

export interface SosResult {
  incident: { latitude: number; longitude: number };
  totalCandidates: number;
  candidates: SosCandidate[];
}

export async function runSosSimulation(incident: LatLng): Promise<SosResult> {
  // --- Step 1: MongoDB geospatial query (the 2dsphere index earns its keep) --
  const nearby = await DeviceTelemetryModel.find({
    location: {
      $near: {
        $geometry: { type: "Point", coordinates: [incident.lng, incident.lat] },
        $maxDistance: SEARCH_RADIUS_METERS,
      },
    },
  }).lean();

  if (nearby.length === 0) {
    return {
      incident: { latitude: incident.lat, longitude: incident.lng },
      totalCandidates: 0,
      candidates: [],
    };
  }

  // --- Step 2: APPLICATION-LEVEL JOIN across databases ----------------------
  // MongoDB and Postgres cannot share a foreign key, so we bridge them here in
  // code: take the loraIds Mongo returned, fetch their owner metadata from
  // Postgres in ONE query, and stitch the two record sets together by loraId.
  const loraIds = nearby.map((t) => t.loraId);
  const devices = await prisma.device.findMany({
    where: { loraId: { in: loraIds } },
    include: { owner: true },
  });
  const deviceByLora = new Map(devices.map((d) => [d.loraId, d]));

  // --- Step 3: score each candidate -----------------------------------------
  const candidates: SosCandidate[] = nearby.map((t) => {
    const device = deviceByLora.get(t.loraId);
    const [lng, lat] = t.location!.coordinates;
    const distanceMeters = haversine(incident, { lat, lng });

    // WHY PROXIMITY IS NOT A TERM IN THE SCORE ITSELF: the MongoDB `$near`
    // geo-query above has ALREADY filtered every candidate to within the
    // service radius and returned them ordered by distance. So among devices
    // that are all "close enough", the availability ranking is decided by two
    // things the spec cares about — how RECENTLY the device transmitted, and
    // how much BATTERY it has left:
    //   score = 0.6 * recencyScore + 0.4 * batteryScore
    // Recency is weighted highest because a stale position is worse than a
    // slightly lower battery when seconds matter.
    const batteryScore = t.batteryLevel / 100;
    const minutesSinceSeen = (Date.now() - new Date(t.lastSeenAt).getTime()) / 60000;
    const recencyScore = 1 - Math.min(minutesSinceSeen / 60, 1);
    const score = 0.6 * recencyScore + 0.4 * batteryScore;

    return {
      loraId: t.loraId,
      deviceType: t.deviceType,
      ownerFirstName: device?.owner.firstName ?? null,
      location: { lat, lng },
      batteryLevel: t.batteryLevel,
      distanceMeters: Math.round(distanceMeters),
      lastSeenAt: new Date(t.lastSeenAt).toISOString(),
      score,
      routedPath: null,
    };
  });

  candidates.sort((a, b) => b.score - a.score);

  // --- Step 4: route only the top N -----------------------------------------
  // computeRoute is async (it may call the OpenRouteService HTTP API), so the
  // top candidates are routed in parallel and awaited together.
  await Promise.all(
    candidates.slice(0, MAX_ROUTED_CANDIDATES).map(async (c) => {
      c.routedPath = await computeRoute(incident, c.location);
    })
  );

  return {
    incident: { latitude: incident.lat, longitude: incident.lng },
    totalCandidates: candidates.length,
    candidates,
  };
}

// Great-circle distance in metres.
function haversine(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}
