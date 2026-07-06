import { Router } from "express";
import { getContent, updateContent } from "./content.controller";
import { authMiddleware, requireAdmin } from "../auth/auth.middleware";

const router = Router();

// GET is PUBLIC — the landing page reads it to render marketing copy.
router.get("/", getContent);
// PUT is ADMIN-ONLY — only an authenticated operator may edit the site copy.
router.put("/", authMiddleware, requireAdmin, updateContent);

export default router;
