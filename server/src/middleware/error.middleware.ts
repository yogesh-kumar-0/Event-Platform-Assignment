import type { ErrorRequestHandler } from "express";
import { HttpError } from "../utils/http-error.js";

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  void next;
  const status = error instanceof HttpError ? error.statusCode : 500;
  const message =
    error instanceof Error && status < 500
      ? error.message
      : "Internal server error";
  if (status === 500) console.error(error);
  res.status(status).json({ success: false, error: message });
};
