import type { Request, Response } from "express";
import * as service from "../services/participant.service.js";
import { participantQuerySchema } from "../validators/participant.validators.js";

const query = (req: Request) => participantQuerySchema.parse(req.query);
export const list = async (req: Request, res: Response) =>
  res.json({
    success: true,
    data: await service.listParticipants(
      req.auth!.userId,
      String(req.params.eventId),
      query(req),
    ),
  });
export const listOrganization = async (req: Request, res: Response) =>
  res.json({
    success: true,
    data: await service.listOrganizationParticipants(
      req.auth!.userId,
      query(req),
    ),
  });
export const stats = async (req: Request, res: Response) =>
  res.json({
    success: true,
    data: await service.getStats(req.auth!.userId, String(req.params.eventId)),
  });
export const csv = async (req: Request, res: Response) => {
  const content = await service.exportParticipants(
    req.auth!.userId,
    String(req.params.eventId),
    query(req),
  );
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="participants-${String(req.params.eventId)}.csv"`,
  );
  res.send(content);
};
export const csvOrganization = async (req: Request, res: Response) => {
  const content = await service.exportOrganizationParticipants(
    req.auth!.userId,
    query(req),
  );
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="participants.csv"',
  );
  res.send(content);
};
