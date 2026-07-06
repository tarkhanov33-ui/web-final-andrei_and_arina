// Token minting / verification. Two secrets, two lifetimes — see comments.
import jwt from "jsonwebtoken";
import { env } from "../config/env";

// WHY 15 MINUTES: the access token is bearer-attached to every protected
// request and is readable by our own JavaScript (it lives in React memory on
// the client). Keeping it short-lived caps the damage window if it is ever
// leaked — after 15 minutes it is useless and the client must present the
// HttpOnly refresh cookie to get a new one.
const ACCESS_TTL = "15m";
// WHY 7 DAYS: the refresh token lives only in an HttpOnly cookie unreadable by
// JavaScript, so it is far better protected — it can afford a longer life,
// which is what keeps a user "logged in" across days without re-entering a
// password.
const REFRESH_TTL = "7d";

export interface AccessClaims {
  sub: string;       // user id
  isAdmin: boolean;
  firstName: string;
}

export function signAccessToken(claims: AccessClaims): string {
  return jwt.sign(claims, env.jwtAccessSecret, { expiresIn: ACCESS_TTL });
}

export function signRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.jwtRefreshSecret, { expiresIn: REFRESH_TTL });
}

export function verifyAccessToken(token: string): AccessClaims {
  return jwt.verify(token, env.jwtAccessSecret) as AccessClaims;
}

export function verifyRefreshToken(token: string): { sub: string } {
  return jwt.verify(token, env.jwtRefreshSecret) as { sub: string };
}
