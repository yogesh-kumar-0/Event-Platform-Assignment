import type { Request, Response } from "express";
import * as eventService from "../services/event.service.js";
import type { EventStatus } from "../types/models.js";

export const dashboard = async (req: Request, res: Response): Promise<void> => {
  res.json({
    success: true,
    data: await eventService.getDashboardSummary(req.auth!.userId),
  });
};
export const list = async (
  req: Request,
  res: Response,
  filters?: { page: number; pageSize: number; status?: EventStatus | undefined },
): Promise<void> => {
  res.json({
    success: true,
    data: await eventService.listEvents(
      req.auth!.userId,
      filters ??
        (req.query as unknown as {
          page: number;
          pageSize: number;
          status?: EventStatus;
        }),
    ),
  });
};
export const get = async (req: Request, res: Response): Promise<void> => {
  const eventId =
    typeof req.params.eventId === "string" ? req.params.eventId : "";
  res.json({
    success: true,
    data: await eventService.getEvent(req.auth!.userId, eventId),
  });
};
export const create = async (req: Request, res: Response): Promise<void> => {
  res.status(201).json({
    success: true,
    data: await eventService.createEvent(req.auth!.userId, req.body),
  });
};
export const update = async (req: Request, res: Response): Promise<void> => {
  const eventId =
    typeof req.params.eventId === "string" ? req.params.eventId : "";
  res.json({
    success: true,
    data: await eventService.updateEvent(req.auth!.userId, eventId, req.body),
  });
};
export const publishing = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const action = req.body.action as
    "publish" | "unpublish" | "close" | "open" | "cancel";
  res.json({
    success: true,
    data: await eventService.setPublishing(
      req.auth!.userId,
      String(req.params.eventId),
      action,
    ),
  });
};
export const remove = async (req: Request, res: Response): Promise<void> => {
  await eventService.deleteEvent(req.auth!.userId, String(req.params.eventId));
  res.status(204).send();
};
