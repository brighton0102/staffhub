import { Router } from "express";

import { requireTrustedOrigin } from "../middleware/origin.middleware";

import {
  register,
  login,
  refresh,
  logout,
} from "../controllers/auth.controller";

const router = Router();

// REGISTER
router.post("/register", register);

// LOGIN
router.post("/login", requireTrustedOrigin, login);

// REFRESH TOKEN
router.post("/refresh", requireTrustedOrigin, refresh);

// LOGOUT
router.post("/logout", requireTrustedOrigin, logout);

export default router;
