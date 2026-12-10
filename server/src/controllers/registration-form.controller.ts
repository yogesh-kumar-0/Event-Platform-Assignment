import type { Request, Response } from "express";
import * as service from "../services/registration-form.service.js";
export const get = async (req: Request, res: Response): Promise<void> => {
  res.json({
    success: true,
    data: await service.getForm(req.auth!.userId, String(req.params.eventId)),
  });
};
export const save = async (req: Request, res: Response): Promise<void> => {
  res.json({
    success: true,
    data: await service.saveForm(
      req.auth!.userId,
      String(req.params.eventId),
      req.body,
    ),
  });
};
