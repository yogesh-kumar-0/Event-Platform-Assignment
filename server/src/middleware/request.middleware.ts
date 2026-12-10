import type { RequestHandler } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

export const validateBody =
  (schema: z.ZodType): RequestHandler =>
  (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(
          400,
          parsed.error.issues.map((issue) => issue.message).join(", "),
        ),
      );
      return;
    }
    req.body = parsed.data;
    next();
  };

export const requireSameOrigin: RequestHandler = (req, _res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    next();
    return;
  }
  const origin = req.get("origin");
  if (origin && origin !== env.clientUrl) {
    next(new HttpError(403, "Cross-origin request rejected"));
    return;
  }
  next();
};
