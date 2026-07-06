// Centralised, typed access to environment variables so the rest of the code
// never touches process.env directly (one place to validate / default).
import dotenv from "dotenv";
dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  databaseUrl: required("DATABASE_URL"),
  mongoUrl: required("MONGO_URL"),
  jwtAccessSecret: required("JWT_ACCESS_SECRET", "dev-access-secret-change-me"),
  jwtRefreshSecret: required("JWT_REFRESH_SECRET", "dev-refresh-secret-change-me"),
  port: parseInt(required("PORT", "4000"), 10),
  corsOrigin: required("CORS_ORIGIN", "http://localhost:3000"),
  // OpenRouteService routing. If orsApiKey is empty, the routing engine
  // transparently falls back to the offline grid router.
  orsApiKey: process.env.ORS_API_KEY || "",
  // Spec req #10: arrival instructions along BIKE paths, not aerial lines.
  orsProfile: process.env.ORS_PROFILE || "cycling-regular",
  // Spec req #10: the "who is nearby" search radius is a configurable simulator
  // parameter (metres), not a magic number buried in the code.
  simRadiusMeters: parseInt(process.env.SIM_RADIUS_METERS || "500", 10),
  isProd: process.env.NODE_ENV === "production",
};
