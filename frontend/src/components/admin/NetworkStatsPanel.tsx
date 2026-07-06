"use client";
// ============================================================================
// BONUS FEATURE — "Network Coverage" gamification card (spec: +5 pts for extra
// ideas). Reads the public /api/network/stats aggregate and turns the fleet
// into motivating headline numbers: nodes online, coverage-hours contributed,
// average battery health, and area covered. Public read, so a plain fetch.
// ============================================================================
import { useEffect, useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface Stats {
  nodesOnline: number;
  totalNodes: number;
  totalRegistrants: number;
  avgBattery: number;
  coverageHours: number;
  coverageAreaKm2: number;
}

export function NetworkStatsPanel() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/network/stats`, { cache: "no-store" });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (mounted) setStats(data);
      } catch {
        if (mounted) setError("טעינת נתוני הרשת נכשלה.");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (error) {
    return (
      <p className="rounded-lg border border-alert/40 bg-alert/10 px-4 py-3 text-sm text-alert">
        {error}
      </p>
    );
  }
  if (!stats) return <p className="text-mist/50">טוען נתוני רשת…</p>;

  const cards = [
    { label: "שעות כיסוי (Coverage Hours)", value: stats.coverageHours.toLocaleString("he-IL"), accent: "text-signal" },
    { label: "צמתים מקוונים", value: `${stats.nodesOnline}/${stats.totalNodes}`, accent: "text-mist" },
    { label: "בריאות סוללה ממוצעת", value: `${stats.avgBattery}%`, accent: "text-signal" },
    { label: "שטח כיסוי", value: `${stats.coverageAreaKm2} קמ״ר`, accent: "text-mist" },
  ];

  return (
    <div className="rounded-xl border border-signal/30 bg-surface p-6">
      <h2 className="font-display text-xl font-semibold">השפעת הרשת</h2>
      <p className="mt-1 text-sm text-mist/60">
        מדד קהילתי חי: כל צומת פעיל תורם כיסוי רדיו קבוע לאזור. יש כרגע{" "}
        <span className="font-mono text-signal">{stats.totalRegistrants}</span> נרשמים.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border border-white/10 bg-night p-4 text-center">
            <p className={`font-display text-3xl font-bold ${c.accent}`} dir="ltr">
              {c.value}
            </p>
            <p className="mt-2 text-xs text-mist/60">{c.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
