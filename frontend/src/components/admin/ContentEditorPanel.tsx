"use client";
// ============================================================================
// Marketing content editor (spec req #12). Loads the content map from the
// public GET /api/content, and saves via the admin-only PUT /api/content
// through authFetch (so an expired token is rotated silently). The public
// landing page reflects edits on its next server render.
// ============================================================================
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/authContext";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const FIELDS: { key: string; label: string; multiline?: boolean }[] = [
  { key: "callToParticipate_title", label: "קול קורא — כותרת" },
  { key: "callToParticipate_body", label: "קול קורא — תוכן", multiline: true },
  { key: "buy_title", label: "קנייה — כותרת" },
  { key: "buy_body", label: "קנייה — תוכן", multiline: true },
  { key: "maintenance_title", label: "אחזקה — כותרת" },
  { key: "maintenance_body", label: "אחזקה — תוכן", multiline: true },
  { key: "registration_title", label: "רישום — כותרת" },
  { key: "registration_body", label: "רישום — תוכן", multiline: true },
];

type Status = "idle" | "loading" | "saving" | "saved" | "error";

export function ContentEditorPanel() {
  const { authFetch } = useAuth();
  const [values, setValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/content`, { cache: "no-store" });
        const data = await res.json();
        if (mounted) {
          setValues(data.content ?? {});
          setStatus("idle");
        }
      } catch {
        if (mounted) {
          setError("טעינת התוכן נכשלה.");
          setStatus("error");
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  async function save() {
    setStatus("saving");
    setError(null);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/content`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: values }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "השמירה נכשלה.");
      }
      setStatus("saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "השמירה נכשלה.");
      setStatus("error");
    }
  }

  if (status === "loading") {
    return <p className="text-mist/50">טוען תוכן…</p>;
  }

  return (
    <div className="rounded-xl border border-white/10 bg-surface p-6">
      <h2 className="font-display text-xl font-semibold">עריכת דפי השיווק</h2>
      <p className="mt-1 text-sm text-mist/60">
        טקסטים אלו מוצגים בדף הבית: קול קורא להשתתפות, קנייה, אחזקה ורישום.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {FIELDS.map((field) => (
          <label key={field.key} className="block">
            <span className="text-sm font-medium text-mist/80">{field.label}</span>
            {field.multiline ? (
              <textarea
                value={values[field.key] ?? ""}
                onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.target.value }))}
                rows={3}
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-night px-4 py-2.5 text-mist outline-none focus:border-signal"
              />
            ) : (
              <input
                value={values[field.key] ?? ""}
                onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-night px-4 py-2.5 text-mist outline-none focus:border-signal"
              />
            )}
          </label>
        ))}
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-alert/40 bg-alert/10 px-4 py-3 text-sm text-alert">
          {error}
        </p>
      )}

      <div className="mt-6 flex items-center gap-4">
        <button
          onClick={save}
          disabled={status === "saving"}
          className="rounded-lg bg-alert px-6 py-2.5 font-display font-semibold text-white transition hover:bg-alert/90 disabled:opacity-50"
        >
          {status === "saving" ? "שומר…" : "שמירת שינויים"}
        </button>
        {status === "saved" && <span className="text-sm text-signal">נשמר ✓</span>}
      </div>
    </div>
  );
}
