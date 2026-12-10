import type { Request, Response } from "express";
import { getPublicEvent } from "../services/public-event.service.js";
import { createRegistration } from "../services/registration.service.js";
export const get = async (req: Request, res: Response): Promise<void> => {
  res.json({
    success: true,
    data: await getPublicEvent(String(req.params.slug)),
  });
};
export const register = async (req: Request, res: Response): Promise<void> => {
  res
    .status(201)
    .json({
      success: true,
      data: await createRegistration(String(req.params.slug), {
        ...req.body,
        submissionKey: req.get("Idempotency-Key") ?? req.body.submissionKey,
      }),
    });
};
