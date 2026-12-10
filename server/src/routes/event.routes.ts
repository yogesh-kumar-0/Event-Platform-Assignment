import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/request.middleware.js";
import * as controller from "../controllers/event.controller.js";
import {
  createEventSchema,
  eventListSchema,
  updateEventSchema,
} from "../validators/event.validators.js";
import { HttpError } from "../utils/http-error.js";
import * as pageController from "../controllers/event-page.controller.js";
import { eventPageSchema } from "../validators/event-page.validators.js";
import * as formController from "../controllers/registration-form.controller.js";
import { registrationFormSchema } from "../validators/registration-form.validators.js";
import * as ticketController from "../controllers/ticket-category.controller.js";
import {
  ticketCategorySchema,
  updateTicketCategorySchema,
} from "../validators/ticket-category.validators.js";
import * as participantController from "../controllers/participant.controller.js";

const router = Router();
router.use(requireAuth);
router.get("/dashboard", controller.dashboard);
router.get("/", (req, res, next) => {
  const parsed = eventListSchema.safeParse(req.query);
  if (!parsed.success) {
    next(new HttpError(400, "Invalid event filters"));
    return;
  }
  controller.list(req, res, parsed.data).catch(next);
});
router.get("/:eventId/page", pageController.get);
router.put(
  "/:eventId/page",
  validateBody(eventPageSchema),
  pageController.save,
);
router.get("/:eventId/form", formController.get);
router.put(
  "/:eventId/form",
  validateBody(registrationFormSchema),
  formController.save,
);
router.get("/:eventId/tickets", ticketController.list);
router.post(
  "/:eventId/tickets",
  validateBody(ticketCategorySchema),
  ticketController.create,
);
router.patch(
  "/:eventId/tickets/:ticketId",
  validateBody(updateTicketCategorySchema),
  ticketController.update,
);
router.delete("/:eventId/tickets/:ticketId", ticketController.remove);
router.get("/:eventId/registrations", participantController.list);
router.get("/:eventId/registrations/stats", participantController.stats);
router.get("/:eventId/registrations/csv", participantController.csv);
router.post(
  "/:eventId/publishing",
  validateBody(
    z.object({
      action: z.enum(["publish", "unpublish", "close", "open", "cancel"]),
    }),
  ),
  controller.publishing,
);
router.delete("/:eventId", controller.remove);
router.get("/:eventId", controller.get);
router.post("/", validateBody(createEventSchema), controller.create);
router.patch("/:eventId", validateBody(updateEventSchema), controller.update);
export default router;
