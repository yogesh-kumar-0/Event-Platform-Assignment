import type { Response } from "express";
import { env } from "../config/env.js";
import { createSession } from "../services/auth.service.js";

const accessCookieOptions = {
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: env.cookieSameSite,
  ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  maxAge: 24 * 60 * 60 * 1000,
  path: "/",
};

export const setAccessCookie = async (
  res: Response,
  userId: string,
): Promise<void> => {
  const { token } = await createSession(userId);
  res.cookie("event_access", token, accessCookieOptions);
};

export const clearAccessCookie = (res: Response): void => {
  res.clearCookie("event_access", {
    path: "/",
    ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  });
};
