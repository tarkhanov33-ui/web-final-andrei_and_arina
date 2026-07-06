"use client";
// ============================================================================
// Registry management (spec req #12): lists registered volunteers from the
// admin-only GET /api/users and allows deleting a registration. Both requests
// go through authFetch, which silently rotates an expired access token and
// retries — so a long editing session never dead-ends on a 401.
// ============================================================================
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/authContext";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface Registration {
  id: string;
  firstName: string;
  lastName: string | null;
  mobilePhone: string;
  registrantType: string;
  createdAt: string;
  devices: { loraId: string; deviceType: string }[];
}

const TYPE_LABELS: Record<string, string> = {
  defib_with_lora: "דפיברילטור + LoRa",
  defib_without_lora: "דפיברילטור ללא LoRa",
  lora_only: "LoRa בלבד",
};

export function RegistrationsPanel() {
  const { authFetch } = useAuth();
  const [rows, setRows] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users`);
      if (!res.ok) throw new Error("טעינת הנרשמים נכשלה.");
      const data = await res.json();
      setRows(data.users ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "שגיאה.");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id: string) {
    try {
      const res = await authFetch(`${API_BASE_URL}/api/users/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("המחיקה נכשלה.");
      setRows((r) => r.filter((row) => row.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "שגיאה במחיקה.");
    }
  }

  return (
    <div className="rounded-xl border border-white/10 bg-surface p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold">נרשמים למערכת</h2>
          <p className="mt-1 text-sm text-mist/60">סה״כ {rows.length} נרשמים</p>
        </div>
        <button
          onClick={load}
          className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-mist/70 hover:border-signal hover:text-signal"
        >
          רענון
        </button>
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-alert/40 bg-alert/10 px-4 py-3 text-sm text-alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-6 text-mist/50">טוען…</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="text-xs uppercase text-mist/50">
              <tr className="border-b border-white/10">
                <th className="py-2 pl-4 font-medium">שם</th>
                <th className="py-2 pl-4 font-medium">טלפון</th>
                <th className="py-2 pl-4 font-medium">סוג</th>
                <th className="py-2 pl-4 font-medium">מזהה LoRa</th>
                <th className="py-2 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-white/5">
                  <td className="py-2 pl-4">
                    {row.firstName} {row.lastName ?? ""}
                  </td>
                  <td className="py-2 pl-4 font-mono" dir="ltr">{row.mobilePhone}</td>
                  <td className="py-2 pl-4">{TYPE_LABELS[row.registrantType] ?? row.registrantType}</td>
                  <td className="py-2 pl-4 font-mono" dir="ltr">
                    {row.devices[0]?.loraId ?? "—"}
                  </td>
                  <td className="py-2">
                    <button
                      onClick={() => remove(row.id)}
                      className="text-xs text-alert hover:underline"
                    >
                      מחיקה
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-mist/40">
                    אין נרשמים עדיין
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
