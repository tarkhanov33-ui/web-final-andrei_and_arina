import { Router } from "express";
import { login, refresh, logout } from "./auth.controller";

const router = Router();

// All three are public in the sense that they establish/refresh/clear identity;
// none require an existing access token (refresh proves itself via the cookie).
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);

export default router;
