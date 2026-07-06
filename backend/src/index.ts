import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import { connectMongo } from "./config/db";
import authRoutes from "./auth/auth.routes";
import userRoutes from "./users/user.routes";
import simulatorRoutes from "./simulator/simulator.routes";
import contentRoutes from "./content/content.routes";
import networkRoutes from "./network/network.routes";

const app = express();

// credentials:true + an explicit origin (not "*") is mandatory for the
// HttpOnly refresh cookie to survive cross-origin (frontend:3000 -> api:4000).
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/simulator", simulatorRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/network", networkRoutes);

async function start() {
  await connectMongo();
  app.listen(env.port, () => {
    console.log(`✅ Server running on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error("Fatal startup error:", err);
  process.exit(1);
});
