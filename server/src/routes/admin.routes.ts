import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as controller from "../controllers/admin.controller.js";
import { requirePlatformAdmin } from "../middleware/admin.middleware.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  requireSameOrigin,
  validateBody,
} from "../middleware/request.middleware.js";
import {
  adminLoginSchema,
  adminOtpSchema,
  organizationStatusSchema,
  takeDownEventSchema,
} from "../validators/admin.validators.js";

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});
const router = Router();

router.use(requireSameOrigin);
router.post(
  "/auth/login",
  adminLoginLimiter,
  validateBody(adminLoginSchema),
  controller.login,
);
router.post(
  "/auth/verify-otp",
  adminLoginLimiter,
  validateBody(adminOtpSchema),
  controller.verifyOtp,
);
router.post(
  "/auth/resend-otp",
  adminLoginLimiter,
  validateBody(adminLoginSchema),
  controller.resendOtp,
);
router.post("/auth/logout", controller.logout);
router.get("/auth/me", requireAuth, requirePlatformAdmin, controller.me);

router.use(requireAuth, requirePlatformAdmin);
router.get("/overview", controller.overview);
router.get("/organizations", controller.organizations);
router.patch(
  "/organizations/:organizationId/status",
  validateBody(organizationStatusSchema),
  controller.updateOrganizationStatus,
);
router.get("/events", controller.events);
router.patch(
  "/events/:eventId/takedown",
  validateBody(takeDownEventSchema),
  controller.takeDownEvent,
);

export default router;
