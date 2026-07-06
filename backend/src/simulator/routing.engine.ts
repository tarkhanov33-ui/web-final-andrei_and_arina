// ============================================================================
// ROUTING ENGINE — real street-following routes via OpenRouteService (ORS),
// with an offline grid-Dijkstra fallback.
//
// WHY ORS: the previous pure-grid Dijkstra knew nothing about roads or
// buildings, so its path cut straight across the map. ORS returns a route
// that follows the actual street network, so a rescuer's path bends around
// buildings like a real navigation app.
//
// WHY WE STILL KEEP THE GRID FALLBACK: ORS is an external HTTP dependency —
// it needs internet and a valid API key, and the free tier is rate-limited.
// If the key is missing, the network is down, or ORS returns an error, we
// fall back to the offline grid router so a live demo never hard-fails on a
// map with no route drawn at all.
// ============================================================================
import { env } from "../config/env";

export interface LatLng {
  lat: number;
  lng: number;
}

// --- Public entry point ------------------------------------------------------
// Async because a real routing service is a network call. The simulator awaits
// these for the top-N candidates.
export async function computeRoute(from: LatLng, to: LatLng): Promise<LatLng[]> {
  if (env.orsApiKey) {
    try {
      return await computeOrsRoute(from, to);
    } catch (err) {
      // Log and degrade gracefully rather than failing the whole simulation.
      console.warn(
        `[routing] ORS request failed, using offline grid fallback: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    }
  }
  return computeGridRoute(from, to);
}

// --- OpenRouteService Directions --------------------------------------------
// Docs: https://openrouteservice.org/dev/#/api-docs/v2/directions
// Profile "foot-walking" models a responder on foot; set ORS_PROFILE to
// "driving-car" or "cycling-regular" to change it.
async function computeOrsRoute(from: LatLng, to: LatLng): Promise<LatLng[]> {
  const url = `https://api.openrouteservice.org/v2/directions/${env.orsProfile}/geojson`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: env.orsApiKey,
      "Content-Type": "application/json",
    },
    // ORS, like GeoJSON, expects [lng, lat] — longitude first.
    body: JSON.stringify({ coordinates: [[from.lng, from.lat], [to.lng, to.lat]] }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`ORS ${response.status} ${response.statusText} ${text}`.trim());
  }

  const data = await response.json();
  const coords: [number, number][] | undefined = data?.features?.[0]?.geometry?.coordinates;
  if (!Array.isArray(coords) || coords.length === 0) {
    throw new Error("ORS returned an empty geometry");
  }
  // Convert ORS [lng, lat] pairs back into our {lat, lng} shape.
  return coords.map(([lng, lat]) => ({ lat, lng }));
}

// ============================================================================
// OFFLINE FALLBACK — grid-based Dijkstra (the original engine).
//
// Lays a uniform lat/lng grid over the coverage area, treats each cell corner
// as a graph node with edges to its 4 neighbours, snaps the incident and the
// device to their nearest nodes, and runs Dijkstra between them. Not
// road-aware, but guarantees a drawn path with zero external dependencies.
// ============================================================================
const GRID_STEPS = 24;

const BOUNDS = {
  minLat: 32.065,
  maxLat: 32.085,
  minLng: 34.8,
  maxLng: 34.83,
};

function nodeId(row: number, col: number): string {
  return `${row}:${col}`;
}

function snapToGrid(p: LatLng): { row: number; col: number } {
  const rowRatio = (p.lat - BOUNDS.minLat) / (BOUNDS.maxLat - BOUNDS.minLat);
  const colRatio = (p.lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng);
  const row = Math.max(0, Math.min(GRID_STEPS, Math.round(rowRatio * GRID_STEPS)));
  const col = Math.max(0, Math.min(GRID_STEPS, Math.round(colRatio * GRID_STEPS)));
  return { row, col };
}

function gridToLatLng(row: number, col: number): LatLng {
  return {
    lat: BOUNDS.minLat + (row / GRID_STEPS) * (BOUNDS.maxLat - BOUNDS.minLat),
    lng: BOUNDS.minLng + (col / GRID_STEPS) * (BOUNDS.maxLng - BOUNDS.minLng),
  };
}

export function computeGridRoute(from: LatLng, to: LatLng): LatLng[] {
  const start = snapToGrid(from);
  const goal = snapToGrid(to);

  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();
  const visited = new Set<string>();

  const startId = nodeId(start.row, start.col);
  dist.set(startId, 0);
  prev.set(startId, null);

  const total = (GRID_STEPS + 1) * (GRID_STEPS + 1);
  while (visited.size < total) {
    let currentId: string | null = null;
    let best = Infinity;
    for (const [id, d] of dist) {
      if (!visited.has(id) && d < best) {
        best = d;
        currentId = id;
      }
    }
    if (currentId === null) break;
    visited.add(currentId);
    if (currentId === nodeId(goal.row, goal.col)) break;

    const [r, c] = currentId.split(":").map(Number);
    const neighbours = [
      [r + 1, c],
      [r - 1, c],
      [r, c + 1],
      [r, c - 1],
    ];
    for (const [nr, nc] of neighbours) {
      if (nr < 0 || nc < 0 || nr > GRID_STEPS || nc > GRID_STEPS) continue;
      const nId = nodeId(nr, nc);
      if (visited.has(nId)) continue;
      const alt = (dist.get(currentId) ?? Infinity) + 1;
      if (alt < (dist.get(nId) ?? Infinity)) {
        dist.set(nId, alt);
        prev.set(nId, currentId);
      }
    }
  }

  const path: LatLng[] = [];
  let cursor: string | null = nodeId(goal.row, goal.col);
  while (cursor) {
    const [r, c] = cursor.split(":").map(Number);
    path.push(gridToLatLng(r, c));
    cursor = prev.get(cursor) ?? null;
  }
  path.reverse();

  return [from, ...path, to];
}
