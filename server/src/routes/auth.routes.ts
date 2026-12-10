import { Router } from "express";
import rateLimit from "express-rate-limit";
import passport from "passport";
import * as controller from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  requireSameOrigin,
  validateBody,
} from "../middleware/request.middleware.js";
import {
  completeProfileSchema,
  emailSchema,
  loginSchema,
  otpSchema,
  resetSchema,
  signupSchema,
} from "../validators/auth.validators.js";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});
const router = Router();
router.use(authLimiter, requireSameOrigin);
router.post("/signup", validateBody(signupSchema), controller.signup);
router.post("/verify-email", validateBody(otpSchema), controller.verifyEmail);
router.post(
  "/resend-verification",
  validateBody(emailSchema),
  controller.resendVerification,
);
router.post("/login", validateBody(loginSchema), controller.login);
router.post(
  "/forgot-password",
  validateBody(emailSchema),
  controller.forgotPassword,
);
router.post(
  "/verify-reset-otp",
  validateBody(otpSchema),
  controller.verifyResetOtp,
);
router.post(
  "/reset-password",
  validateBody(resetSchema),
  controller.resetPassword,
);
router.post("/logout", controller.logout);
router.get("/me", requireAuth, controller.me);
router.post(
  "/complete-profile",
  requireAuth,
  validateBody(completeProfileSchema),
  controller.completeProfile,
);
router.get("/google", controller.googleStart);
router.get("/google/redirect", (req, res, next) => {
  const state =
    typeof req.query.state === "string" ? req.query.state : undefined;
  passport.authenticate("google", {
    session: false,
    scope: ["profile", "email"],
    state,
  })(req, res, next);
});
router.get(
  "/google/callback",
  controller.validateGoogleState,
  passport.authenticate("google", { session: false }),
  controller.googleCallback,
);
export default router;
