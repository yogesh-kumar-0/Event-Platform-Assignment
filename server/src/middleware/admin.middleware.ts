import type { RequestHandler } from "express";
import { env } from "../config/env.js";
import { UserModel } from "../models/user.model.js";

export const requirePlatformAdmin: RequestHandler = async (
  req,
  res,
  next,
) => {
  if (!req.auth) {
    res
      .status(401)
      .json({ success: false, error: "Authentication required" });
    return;
  }
  const user = await UserModel.findOne({
    _id: req.auth.userId,
    email: env.platformAdminEmail,
    role: "platform_admin",
    isActive: true,
  })
    .select("_id")
    .lean();
  if (!user) {
    res
      .status(403)
      .json({ success: false, error: "Platform administrator access required" });
    return;
  }
  next();
};
