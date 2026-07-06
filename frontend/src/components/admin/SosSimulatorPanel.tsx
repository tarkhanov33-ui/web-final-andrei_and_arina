"use client";
// ============================================================================
// SOS simulator panel: triggers a mock incident and renders the rescue map.
// The map is imported with next/dynamic { ssr: false } because Leaflet touches
// `window`/`document` and must never run during Next.js's server render pass.
// The protected request goes through authFetch, so an expired access token is
// rotated silently mid-session (no logout).
// ============================================================================
import { useState } from "react";
import dynamic from "next/dynamic";
import { useAuth } from "@/lib/authContext";

const RescueMap = dynamic(
  () => import("@/components/map/RescueMap").then((mod) => mod.RescueMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-mist/40">טוען מפה…</div>
    ),
  }
);

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Ramat Gan / Givatayim bounds — matches backend/src/seed/geoUtils.ts so a mock
// SOS always lands where the seeded devices actually are.
const RAMAT_GAN_BOUNDS = { minLat: 32.065, maxLat: 32.085, minLng: 34.8, maxLng: 34.83 };

function randomMockIncidentCoordinate() {
  const lat = RAMAT_GAN_BOUNDS.minLat + Math.random() * (RAMAT_GAN_BOUNDS.maxLat - RAMAT_GAN_BOUNDS.minLat);
  const lng = RAMAT_GAN_BOUNDS.minLng + Math.random() * (RAMAT_GAN_BOUNDS.maxLng - RAMAT_GAN_BOUNDS.minLng);
  return { lat, lng };
}

interface SosCandidate {
  loraId: string;
  deviceType: string;
  location: { lat: number; lng: number };
  batteryLevel: number;
  distanceMeters: number;
  lastSeenAt: string;
  score: number;
  routedPath: { lat: number; lng: number }[] | null;
}

interface SosResponse {
  incident: { latitude: number; longitude: number };
  totalCandidates: number;
  candidates: SosCandidate[];
}

export function SosSimulatorPanel() {
  const { authFetch } = useAuth();
  const [result, setResult] = useState<SosResponse | null>(null);
  const [isTriggering, setIsTriggering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function triggerSos() {
    setIsTriggering(true);
    setError(null);
    const incident = randomMockIncidentCoordinate();
    try {
      const response = await authFetch(`${API_BASE_URL}/api/simulator/sos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(incident),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "הסימולציה נכשלה.");
      }
      const data: SosResponse = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "משהו השתבש.");
    } finally {
      setIsTriggering(false);
    }
  }

  return (
    <div>
      <div className="rounded-xl border border-alert/30 bg-surface p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-semibold">הפעלת אות מצוקה (SOS)</h2>
            <p className="mt-1 text-sm text-mist/60">
              מדמה אות מצוקה מנקודה אקראית בתוך אזור הכיסוי ברמת גן.
            </p>
          </div>
          <button
            onClick={triggerSos}
            disabled={isTriggering}
            className="whitespace-nowrap rounded-lg bg-alert px-6 py-3 font-display font-semibold text-white transition hover:bg-alert/90 disabled:opacity-50"
          >
            {isTriggering ? "מנייד…" : "הפעל סימולציית מצוקה"}
          </button>
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-alert/40 bg-alert/10 px-4 py-3 text-sm text-alert">
            {error}
          </p>
        )}

        {result && (
          <p className="mt-4 font-mono text-sm text-signal" dir="rtl">
            נמצאו {result.totalCandidates} מכשירים בקרבת הנקודה{" "}
            {result.incident.latitude.toFixed(4)}, {result.incident.longitude.toFixed(4)}
          </p>
        )}
      </div>

      <div className="mt-8 h-[500px] overflow-hidden rounded-xl border border-white/10">
        <RescueMap
          incident={result ? { lat: result.incident.latitude, lng: result.incident.longitude } : null}
          candidates={result?.candidates ?? []}
        />
      </div>
    </div>
  );
}
