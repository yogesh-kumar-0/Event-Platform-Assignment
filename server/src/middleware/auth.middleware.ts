import type { NextFunction, Request, Response } from "express";
import { SessionModel } from "../models/session.model.js";
import { OrganizationModel } from "../models/organization.model.js";
import { UserModel } from "../models/user.model.js";
import { verifyAuthToken } from "../utils/auth-token.js";
import { hashSecret } from "../utils/crypto.js";

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = req.cookies?.event_access;
    if (!token) {
      res
        .status(401)
        .json({ success: false, error: "Authentication required" });
      return;
    }
    const payload = verifyAuthToken(token);
    const session = await SessionModel.findOne({
      _id: payload.sid,
      userId: payload.sub,
      tokenHash: hashSecret(token),
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    }).select("+tokenHash");
    const user = await UserModel.findById(payload.sub);
    if (!session || !user?.isActive) {
      res
        .status(401)
        .json({ success: false, error: "Session is invalid or expired" });
      return;
    }
    if (user.role !== "platform_admin" && user.organizationId) {
      const organization = await OrganizationModel.findById(
        user.organizationId,
      ).select("isActive");
      if (!organization?.isActive) {
        res
          .status(403)
          .json({ success: false, error: "This organization account is inactive" });
        return;
      }
    }
    req.auth = { userId: user.id, sessionId: session.id };
    next();
  } catch {
    res.status(401).json({ success: false, error: "Authentication required" });
  }
};
