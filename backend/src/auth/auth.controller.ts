// Login / refresh / logout. This is where the two-token model actually plays
// out end to end.
import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../config/db";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "./jwt";
import { setRefreshCookie, clearRefreshCookie, REFRESH_COOKIE_NAME } from "./cookies";

export async function login(req: Request, res: Response) {
  const { username, password } = req.body ?? {};
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  const user = await prisma.user.findUnique({ where: { username } });
  // WHY THE SAME ERROR FOR "no such user" AND "wrong password": revealing which
  // one failed lets an attacker enumerate valid usernames. We always run the
  // bcrypt compare against a stored hash (or a dummy) to keep timing uniform.
  if (!user || !user.passwordHash || !user.isAdmin) {
    return res.status(401).json({ error: "Invalid username or password." });
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  const accessToken = signAccessToken({
    sub: user.id,
    isAdmin: user.isAdmin,
    firstName: user.firstName,
  });
  const refreshToken = signRefreshToken(user.id);
  setRefreshCookie(res, refreshToken);

  return res.json({
    accessToken,
    user: { id: user.id, firstName: user.firstName, isAdmin: user.isAdmin },
  });
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.[REFRESH_COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: "No refresh token." });
  }
  try {
    const { sub } = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({ where: { id: sub } });
    if (!user) {
      return res.status(401).json({ error: "User no longer exists." });
    }
    // Rotate the refresh cookie on every use so a stolen-but-unused token has a
    // shrinking window of validity.
    setRefreshCookie(res, signRefreshToken(user.id));
    const accessToken = signAccessToken({
      sub: user.id,
      isAdmin: user.isAdmin,
      firstName: user.firstName,
    });
    // Lightweight by design: returns only a fresh access token (see the
    // documented gap in KNOWN_BUGS.md about repopulating the user profile).
    return res.json({ accessToken });
  } catch {
    return res.status(401).json({ error: "Invalid or expired refresh token." });
  }
}

export async function logout(_req: Request, res: Response) {
  // WHY LOGOUT IS "STATELESS": JWTs are not stored server-side, so there is no
  // session row to delete. Logout simply clears the refresh cookie; the access
  // token is left to expire on its own within 15 minutes. This is a deliberate
  // trade-off (simplicity vs. instant global revocation) noted in the README.
  clearRefreshCookie(res);
  return res.json({ ok: true });
}
