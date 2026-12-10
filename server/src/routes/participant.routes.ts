import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import * as controller from "../controllers/participant.controller.js";

const router = Router();
router.use(requireAuth);
router.get("/", controller.listOrganization);
router.get("/csv", controller.csvOrganization);

export default router;
