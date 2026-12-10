import type { Request, Response } from "express";
import * as service from "../services/ticket-category.service.js";
export const list = async (req: Request, res: Response): Promise<void> => {
  res.json({
    success: true,
    data: await service.list(req.auth!.userId, String(req.params.eventId)),
  });
};
export const create = async (req: Request, res: Response): Promise<void> => {
  res.status(201).json({
    success: true,
    data: await service.create(
      req.auth!.userId,
      String(req.params.eventId),
      req.body,
    ),
  });
};
export const update = async (req: Request, res: Response): Promise<void> => {
  res.json({
    success: true,
    data: await service.update(
      req.auth!.userId,
      String(req.params.eventId),
      String(req.params.ticketId),
      req.body,
    ),
  });
};
export const remove = async (req: Request, res: Response): Promise<void> => {
  await service.remove(
    req.auth!.userId,
    String(req.params.eventId),
    String(req.params.ticketId),
  );
  res.status(204).send();
};
