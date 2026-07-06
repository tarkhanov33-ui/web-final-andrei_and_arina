// Request guards. authMiddleware proves WHO you are (valid access token);
// requireAdmin proves you are ALLOWED (isAdmin). Split intentionally so a
// future non-admin authenticated route can reuse authMiddleware alone.
import { NextFunction, Request, Response } from "express";
import { TokenExpiredError } from "jsonwebtoken";
import { verifyAccessToken, AccessClaims } from "./jwt";

// Augment Express's Request so downstream handlers get a typed `req.user`.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AccessClaims;
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or malformed Authorization header.", code: "no_token" });
  }
  const token = header.slice("Bearer ".length);
  try {
    req.user = verifyAccessToken(token);
    return next();
  } catch (err) {
    // WHY WE DISTINGUISH TokenExpiredError FROM EVERY OTHER FAILURE:
    // an EXPIRED token is the normal, expected end-of-life of a 15-minute
    // access token — it is NOT an attack. We answer it with a specific
    // `code: "token_expired"` so the client's fetch wrapper can transparently
    // call /refresh (using the HttpOnly cookie), get a fresh access token, and
    // RETRY the original request — "silent rotation", with no visible logout.
    // A TAMPERED or otherwise malformed token (JsonWebTokenError) is a
    // different situation entirely: there is nothing to silently rotate, so we
    // return `code: "token_invalid"` and the client treats it as logged-out.
    if (err instanceof TokenExpiredError) {
      return res.status(401).json({ error: "Access token expired.", code: "token_expired" });
    }
    return res.status(401).json({ error: "Invalid access token.", code: "token_invalid" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user?.isAdmin) {
    return res.status(403).json({ error: "Admin privileges required." });
  }
  return next();
}
