import type { Request, Response } from "express";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";
import { signAuthToken, verifyAuthToken } from "../utils/auth-token.js";
import { secretsMatch, createState } from "../utils/crypto.js";
import { clearAccessCookie, setAccessCookie } from "../utils/access-cookie.js";
import * as authService from "../services/auth.service.js";

const resetCookie = {
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: env.cookieSameSite,
  ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  maxAge: 15 * 60 * 1000,
  path: "/api/auth",
};

export const signup = async (req: Request, res: Response): Promise<void> => {
  await authService.signup(req.body);
  res.status(201).json({
    success: true,
    data: {
      message: "Account created. Check your email for the verification code.",
    },
  });
};
export const verifyEmail = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = await authService.verifyEmail(req.body.email, req.body.otp);
  await setAccessCookie(res, user.id);
  res.json({
    success: true,
    data: {
      message: "Email verified",
      redirect: user.profileCompleted ? "/dashboard" : "/complete-profile",
    },
  });
};
export const resendVerification = async (
  req: Request,
  res: Response,
): Promise<void> => {
  await authService.resendVerification(req.body.email);
  res.json({
    success: true,
    data: {
      message: "If the account is eligible, a verification code has been sent.",
    },
  });
};
export const login = async (req: Request, res: Response): Promise<void> => {
  const user = await authService.login(req.body.email, req.body.password);
  await setAccessCookie(res, user.id);
  res.json({ success: true, data: { redirect: "/dashboard" } });
};
export const forgotPassword = async (
  req: Request,
  res: Response,
): Promise<void> => {
  await authService.requestPasswordReset(req.body.email);
  res.json({
    success: true,
    message: "If an account exists, a reset code has been sent.",
  });
};
export const verifyResetOtp = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const token = await authService.verifyPasswordReset(
    req.body.email,
    req.body.otp,
  );
  res.cookie("event_reset", token, resetCookie);
  res.json({ success: true, message: "Reset code verified" });
};
export const resetPassword = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const token = req.cookies?.event_reset;
  if (!token) throw new HttpError(401, "Reset verification required");
  await authService.resetPassword(token, req.body.password);
  res.clearCookie("event_reset", { path: "/api/auth" });
  res.json({ success: true, message: "Password updated" });
};
export const logout = async (req: Request, res: Response): Promise<void> => {
  const token = req.cookies?.event_access;
  let sessionId: string | undefined;
  if (token) {
    try {
      const payload = verifyAuthToken(token);
      if (payload.purpose === "access") sessionId = payload.sid;
    } catch {
      // An expired or malformed cookie must not prevent the browser from signing out.
    }
  }
  if (sessionId) await authService.revokeSession(sessionId);
  clearAccessCookie(res);
  res.json({ success: true });
};
export const me = async (req: Request, res: Response): Promise<void> => {
  res.json({
    success: true,
    data: { userId: req.auth!.userId },
  });
};

export const googleStart = (req: Request, res: Response): void => {
  if (!env.googleClientId)
    throw new HttpError(503, "Google authentication is not configured");
  const nonce = createState();
  const state = signAuthToken({ sub: "oauth", sid: nonce }, "10m");
  res.cookie(
    "oauth_state",
    state,
    {
      httpOnly: true,
      secure: env.cookieSecure,
      sameSite: env.cookieSameSite,
      ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
      maxAge: 10 * 60 * 1000,
      path: "/",
    },
  );
  res.redirect(`/api/auth/google/redirect?state=${encodeURIComponent(state)}`);
};

export const validateGoogleState = (
  req: Request,
  _res: Response,
  next: (error?: unknown) => void,
): void => {
  const cookieState = req.cookies?.oauth_state;
  const queryState = typeof req.query.state === "string" ? req.query.state : "";
  try {
    const payload = verifyAuthToken(queryState);
    if (
      payload.sub !== "oauth" ||
      !cookieState ||
      !secretsMatch(cookieState, queryState)
    )
      throw new Error("Invalid OAuth state");
    next();
  } catch {
    next(new HttpError(400, "Invalid OAuth state"));
  }
};

export const googleCallback = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const profile = req.user;
  if (!profile) throw new HttpError(401, "Google authentication failed");
  const result = await authService.resolveGoogleUser({
    id: profile.googleId,
    email: profile.email,
    name: profile.name,
  });
  res.clearCookie("oauth_state", { path: "/" });
  if (result.requiresEmailVerification) {
    res.redirect(`${env.clientUrl}/verify-email`);
    return;
  }
  await setAccessCookie(res, result.userId);
  const redirectPath = result.profileCompleted
    ? "/dashboard"
    : "/complete-profile";
  res.redirect(`${env.clientUrl}${redirectPath}`);
};

export const completeProfile = async (
  req: Request,
  res: Response,
): Promise<void> => {
  if (!req.auth) throw new HttpError(401, "Authentication required");
  await authService.completeGoogleProfile(req.auth.userId, req.body);
  res.json({ success: true, redirect: "/dashboard" });
};
