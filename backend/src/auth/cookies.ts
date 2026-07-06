// One place that knows the refresh-cookie's name and security flags, so login,
// refresh and logout can never drift apart on those settings.
import { Response } from "express";
import { env } from "../config/env";

export const REFRESH_COOKIE_NAME = "refreshToken";

export function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    // HttpOnly: not even our own JavaScript can read this cookie — this is the
    // whole point. An XSS-injected script cannot exfiltrate a token it cannot
    // read. Contrast with the access token, which IS JS-readable but expires
    // in 15 minutes.
    httpOnly: true,
    // In dev we serve over http://localhost, so secure must be false or the
    // browser silently drops the cookie. In production this flips to true.
    secure: env.isProd,
    // Lax is enough here: the cookie rides normal top-level navigations and our
    // own same-site XHR, but is withheld from most cross-site POSTs (CSRF).
    sameSite: "lax",
    path: "/api/auth", // Only ever sent to the auth endpoints that need it.
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days, matching the refresh TTL.
  });
}

export function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, { path: "/api/auth" });
}
