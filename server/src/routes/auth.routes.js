import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  resetPasswordSchema,
} from "../validators/auth.validation.js";
import { authorizeRoles, verifyToken } from "../middlewares/auth.middleware.js";
import { loginRateLimiter } from "../middlewares/rateLimit.middleware.js";

const router = Router();

router.post("/login", loginRateLimiter, validate(loginSchema), authController.login);
router.get("/me", verifyToken, authController.me);
router.post("/refresh", validate(refreshSchema), authController.refresh);
router.post("/logout", verifyToken, authController.logout);

// Example protected RBAC endpoint for Admin-only checks.
router.get(
  "/admin/ping",
  verifyToken,
  authorizeRoles("Admin"),
  (_req, res) => res.status(200).json({ message: "Admin access granted" })
);

// Bonus: password reset structure
router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  authController.forgotPassword
);
router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  authController.resetPassword
);

export default router;
