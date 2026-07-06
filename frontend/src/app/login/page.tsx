"use client";
// ============================================================================
// 'use client' REQUIRED: useState for the fields, useAuth() (a hook), and
// useRouter() for a client-side redirect after login — all browser-side.
// ============================================================================
import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/authContext";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await login(username, password);
      // router.push keeps the in-memory AuthContext state we just set; a full
      // page reload (window.location) would wipe it and force a needless
      // /refresh round-trip one second after logging in.
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "ההתחברות נכשלה.");
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <p className="text-center font-mono text-sm uppercase tracking-widest text-signal">
          קונסולת ניהול
        </p>
        <h1 className="mt-2 text-center font-display text-3xl font-semibold">כניסת אדמין</h1>
        <p className="mt-2 text-center text-sm text-mist/60">מוגבל למפעילי הרשת בלבד.</p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5 rounded-xl border border-white/10 bg-surface p-6"
        >
          <div>
            <label htmlFor="username" className="text-sm font-medium text-mist/80">
              שם משתמש
            </label>
            <input
              id="username"
              required
              autoFocus
              autoComplete="username"
              dir="ltr"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-night px-4 py-2.5 text-mist outline-none focus:border-signal"
              placeholder="micha"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium text-mist/80">
              סיסמה
            </label>
            <input
              id="password"
              required
              type="password"
              autoComplete="current-password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-night px-4 py-2.5 text-mist outline-none focus:border-signal"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-alert/40 bg-alert/10 px-4 py-3 text-sm text-alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-alert py-3 font-display font-semibold text-white transition hover:bg-alert/90 disabled:opacity-50"
          >
            {isSubmitting ? "מתחבר…" : "כניסה"}
          </button>
        </form>
      </div>
    </main>
  );
}
