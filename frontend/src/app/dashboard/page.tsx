"use client";
// ============================================================================
// ADMIN DASHBOARD SHELL — 'use client' (reads live auth state, holds tab
// state). Route protection here is a UX convenience; the REAL enforcement is
// authMiddleware + requireAdmin on every protected backend endpoint. Each panel
// makes its own requests via authFetch (silent token rotation).
// ============================================================================
import { useState } from "react";
import { useAuth } from "@/lib/authContext";
import { SosSimulatorPanel } from "@/components/admin/SosSimulatorPanel";
import { ContentEditorPanel } from "@/components/admin/ContentEditorPanel";
import { RegistrationsPanel } from "@/components/admin/RegistrationsPanel";
import { NetworkStatsPanel } from "@/components/admin/NetworkStatsPanel";

type Tab = "simulator" | "content" | "registrations" | "network";

const TABS: { id: Tab; label: string }[] = [
  { id: "simulator", label: "סימולטור מצוקה" },
  { id: "content", label: "עריכת תוכן שיווקי" },
  { id: "registrations", label: "ניהול נרשמים" },
  { id: "network", label: "השפעת הרשת" },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState<Tab>("simulator");

  if (!user?.isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6 text-center">
        <div>
          <p className="font-mono text-sm uppercase tracking-widest text-alert">גישה מוגבלת</p>
          <h1 className="mt-3 font-display text-2xl font-semibold">נדרשת הרשאת אדמין</h1>
          <a href="/login" className="mt-4 inline-block text-signal hover:underline">
            למסך הכניסה
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-sm uppercase tracking-widest text-signal">קונסולת ניהול</p>
            <h1 className="mt-1 font-display text-3xl font-semibold">שלום, {user.firstName}</h1>
          </div>
          <button
            onClick={() => logout()}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-mist/70 hover:border-signal hover:text-signal"
          >
            התנתקות
          </button>
        </div>

        <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-t-lg px-4 py-2 text-sm font-medium transition ${
                tab === t.id
                  ? "border-b-2 border-alert text-mist"
                  : "text-mist/50 hover:text-mist"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === "simulator" && <SosSimulatorPanel />}
          {tab === "content" && <ContentEditorPanel />}
          {tab === "registrations" && <RegistrationsPanel />}
          {tab === "network" && <NetworkStatsPanel />}
        </div>
      </div>
    </main>
  );
}
