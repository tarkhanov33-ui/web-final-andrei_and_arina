import { Router } from "express";
import { getNetworkStats } from "./network.controller";

const router = Router();

// PUBLIC read-only aggregate — the "network impact" numbers are marketing/
// community stats, safe to show to anyone (no per-user data leaks).
router.get("/stats", getNetworkStats);

export default router;
