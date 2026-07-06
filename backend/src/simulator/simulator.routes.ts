import { Router } from "express";
import { triggerSos } from "./simulator.controller";
import { authMiddleware, requireAdmin } from "../auth/auth.middleware";

const router = Router();

// PROTECTED: only an authenticated admin may fire a simulation. Both guards
// run before the controller — this is the REAL security boundary the frontend
// dashboard's client-side check is merely a UX mirror of.
router.post("/sos", authMiddleware, requireAdmin, triggerSos);

export default router;
