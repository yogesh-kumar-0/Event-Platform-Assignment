import { Router } from "express";
import { validateBody } from "../middleware/request.middleware.js";
import * as controller from "../controllers/public-event.controller.js";
import { registrationSchema } from "../validators/registration.validators.js";
const router = Router();
router.get("/events/:slug", controller.get);
router.post(
  "/events/:slug/registrations",
  validateBody(registrationSchema),
  controller.register,
);
export default router;
