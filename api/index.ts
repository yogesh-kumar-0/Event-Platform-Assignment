import type { Request, Response } from "express";
import { app } from "../server/src/app.js";
import { connectDatabase } from "../server/src/config/database.js";
import { removeLegacyUsernameIndex } from "../server/src/models/user.model.js";
import { ensurePlatformAdmin } from "../server/src/services/admin.service.js";

let initialization: Promise<void> | undefined;

const initialize = (): Promise<void> => {
  if (!initialization) {
    initialization = (async () => {
      await connectDatabase();
      await removeLegacyUsernameIndex();
      await ensurePlatformAdmin();
    })().catch((error: unknown) => {
      initialization = undefined;
      throw error;
    });
  }
  return initialization;
};

export default async function handler(
  request: Request,
  response: Response,
): Promise<void> {
  const requestUrl = new URL(request.url, "http://vercel.local");
  const apiPath = requestUrl.searchParams.get("__apiPath");
  if (apiPath) {
    requestUrl.searchParams.delete("__apiPath");
    request.url = `/api/${apiPath}${requestUrl.search}`;
  }

  try {
    await initialize();
    app(request, response);
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "UnknownError";
    console.error(`Vercel API initialization failed: ${errorType}`);
    response.status(503).json({
      success: false,
      error: "The API is temporarily unavailable.",
    });
  }
}
