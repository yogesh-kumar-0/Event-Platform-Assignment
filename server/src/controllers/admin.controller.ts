import type { Request, Response } from "express";
import * as authController from "./auth.controller.js";
import { setAccessCookie } from "../utils/access-cookie.js";
import { HttpError } from "../utils/http-error.js";
import * as adminService from "../services/admin.service.js";
import {
  adminEventListSchema,
  adminOrganizationListSchema,
} from "../validators/admin.validators.js";

export const login = async (req: Request, res: Response): Promise<void> => {
  await adminService.loginPlatformAdmin(
    req.body.email,
    req.body.password,
  );
  res.json({ success: true, data: { requiresOtp: true } });
};

export const verifyOtp = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const admin = await adminService.verifyPlatformAdminOtp(req.body.otp);
  await setAccessCookie(res, admin.id);
  res.json({ success: true, data: { redirect: "/admin" } });
};

export const resendOtp = async (
  req: Request,
  res: Response,
): Promise<void> => {
  await adminService.resendPlatformAdminOtp(
    req.body.email,
    req.body.password,
  );
  res.json({ success: true, data: { message: "A new code has been sent" } });
};

export const me = async (req: Request, res: Response): Promise<void> => {
  const admin = await adminService.getPlatformAdmin(req.auth!.userId);
  res.json({ success: true, data: admin });
};

export const logout = authController.logout;

export const overview = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  res.json({ success: true, data: await adminService.getOverview() });
};

export const organizations = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const parsed = adminOrganizationListSchema.safeParse(req.query);
  if (!parsed.success) throw new HttpError(400, "Invalid organization filters");
  res.json({
    success: true,
    data: await adminService.listOrganizations(parsed.data),
  });
};

export const updateOrganizationStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const organizationId = req.params.organizationId;
  if (typeof organizationId !== "string")
    throw new HttpError(400, "Invalid organization ID");
  const organization = await adminService.setOrganizationActive(
    organizationId,
    req.body.isActive,
    req.auth!.userId,
  );
  res.json({ success: true, data: organization });
};

export const events = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const parsed = adminEventListSchema.safeParse(req.query);
  if (!parsed.success) throw new HttpError(400, "Invalid event filters");
  res.json({ success: true, data: await adminService.listEvents(parsed.data) });
};

export const takeDownEvent = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const eventId = req.params.eventId;
  if (typeof eventId !== "string") throw new HttpError(400, "Invalid event ID");
  const event = await adminService.takeDownEvent(
    eventId,
    req.body.reason,
    req.auth!.userId,
  );
  res.json({ success: true, data: event });
};
