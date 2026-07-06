"use client";
// ============================================================================
// 'use client' REQUIRED: this Context Provider is built on React hooks
// (useState/useRef/useCallback/useEffect) that only run in a mounted browser
// tree. Ongoing session state cannot live in a Server Component.
// ============================================================================
import {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
  ReactNode,
} from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface AuthUser {
  id: string;
  firstName: string;
  isAdmin: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  // Authenticated fetch with automatic silent token rotation (see below).
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // --------------------------------------------------------------------
  // WHY THE ACCESS TOKEN LIVES IN REACT STATE (in-memory), NEVER localStorage:
  // localStorage is JS-readable — an XSS-injected script could read a stored
  // token in one line and exfiltrate it. An in-memory value has no known
  // storage key to read and resets on reload. The Refresh Token is kept even
  // further out of reach, in an HttpOnly cookie our own JS cannot read either.
  //
  // Defense script: "Storing JWTs in localStorage exposes them to XSS attacks.
  // By keeping the short-lived Access Token in memory and relying on the
  // HttpOnly cookie for the Refresh Token, we secure the application against
  // token theft."
  // --------------------------------------------------------------------
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // WHY A REF MIRRORS THE TOKEN: authFetch is a stable useCallback; if it read
  // `accessToken` from closure it would capture a STALE value after a rotation.
  // The ref always holds the latest token regardless of render timing.
  const accessTokenRef = useRef<string | null>(null);
  const setToken = useCallback((t: string | null) => {
    accessTokenRef.current = t;
    setAccessToken(t);
  }, []);

  const login = useCallback(
    async (username: string, password: string) => {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // credentials:"include" is mandatory here — this is the exact response
        // that sets the HttpOnly refresh cookie (cross-origin :3000 -> :4000).
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "Invalid username or password.");
      }
      const data = await response.json();
      setToken(data.accessToken);
      setUser(data.user);
    },
    [setToken]
  );

  const logout = useCallback(async () => {
    await fetch(`${API_BASE_URL}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    setToken(null);
    setUser(null);
  }, [setToken]);

  // Exchange the HttpOnly refresh cookie for a fresh access token. Returns the
  // new token, or null if the refresh cookie is gone/expired (logged out).
  const refreshAccess = useCallback(async (): Promise<string | null> => {
    try {
      const r = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (!r.ok) throw new Error("refresh failed");
      const d = await r.json();
      setToken(d.accessToken);
      return d.accessToken as string;
    } catch {
      setToken(null);
      setUser(null);
      return null;
    }
  }, [setToken]);

  // --------------------------------------------------------------------
  // SILENT TOKEN ROTATION.
  // authFetch attaches the current Access Token, and if the backend replies
  // 401 with `{ code: "token_expired" }` (see auth.middleware.ts, which
  // explicitly catches TokenExpiredError), it transparently calls /refresh for
  // a new token and RETRIES the original request exactly once. The caller never
  // sees the expiry — the session "rotates" underneath it. A `token_invalid`
  // reply (tampered token) is NOT retried; there is nothing to rotate.
  // --------------------------------------------------------------------
  const authFetch = useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> => {
      const withAuth = (token: string | null): RequestInit => ({
        ...init,
        credentials: "include",
        headers: {
          ...(init.headers || {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      let res = await fetch(input, withAuth(accessTokenRef.current));
      if (res.status === 401) {
        const body = await res.clone().json().catch(() => ({} as { code?: string }));
        if (body?.code === "token_expired") {
          const fresh = await refreshAccess();
          if (fresh) {
            res = await fetch(input, withAuth(fresh)); // retry once with the rotated token
          }
        }
      }
      return res;
    },
    [refreshAccess]
  );

  // Silent session restore on first load (state is wiped on hard reload, which
  // is the accepted trade-off for the in-memory XSS protection above).
  useEffect(() => {
    let isMounted = true;
    (async () => {
      const token = await refreshAccess();
      if (isMounted && !token) {
        // No valid session — expected, silent. `user` stays null.
      }
      if (isMounted) setIsLoading(false);
    })();
    return () => {
      isMounted = false;
    };
  }, [refreshAccess]);

  return (
    <AuthContext.Provider value={{ user, accessToken, isLoading, login, logout, authFetch }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    // Calling useAuth() outside <AuthProvider> is a programmer error (provider
    // forgotten in layout.tsx). Throw so the mistake is impossible to miss.
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}
