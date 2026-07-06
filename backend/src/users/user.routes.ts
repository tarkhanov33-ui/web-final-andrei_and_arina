import { Router } from "express";
import { register, listUsers, removeUser } from "./user.controller";
import { authMiddleware, requireAdmin } from "../auth/auth.middleware";

const router = Router();

// PUBLIC on purpose — anonymous visitors self-register as volunteers. No
// authMiddleware here (this is exactly why the frontend's registration API
// client needs no Authorization header).
router.post("/register", register);

// ADMIN-ONLY registry management (spec req #12).
router.get("/", authMiddleware, requireAdmin, listUsers);
router.delete("/:id", authMiddleware, requireAdmin, removeUser);

export default router;
