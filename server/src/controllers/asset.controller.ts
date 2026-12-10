import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import type { Request, Response } from "express";
import { env } from "../config/env.js";
import { UploadedAssetModel } from "../models/uploaded-asset.model.js";
import { getStorageService, uploadsRoot } from "../services/storage.service.js";
import { validateImageFile } from "../utils/file-validation.js";
import { HttpError } from "../utils/http-error.js";
import { UserModel } from "../models/user.model.js";

const organizationFor = async (userId: string) => {
  const user = await UserModel.findById(userId).select("organizationId");
  if (!user?.organizationId)
    throw new HttpError(403, "Organization profile is required");
  return user.organizationId;
};
export const upload = async (req: Request, res: Response): Promise<void> => {
  if (!req.file) throw new HttpError(400, "An image file is required");
  const organizationId = await organizationFor(req.auth!.userId);
  let stored:
    | Awaited<ReturnType<ReturnType<typeof getStorageService>["upload"]>>
    | undefined;
  try {
    await validateImageFile(req.file, env.uploadMaxBytes);
    const folder =
      typeof req.body.folder === "string" ? req.body.folder : "general";
    stored = await getStorageService().upload(
      {
        path: req.file.path,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
      },
      folder,
    );
    const asset = await UploadedAssetModel.create({
      organizationId,
      uploadedBy: req.auth!.userId,
      originalName: req.file.originalname,
      ...stored,
    });
    res.status(201).json({ success: true, data: asset.toObject() });
  } catch (error) {
    if (stored) await getStorageService().delete(stored);
    else await rm(req.file.path, { force: true });
    throw error;
  }
};
export const remove = async (req: Request, res: Response): Promise<void> => {
  const organizationId = await organizationFor(req.auth!.userId);
  const asset = await UploadedAssetModel.findOne({
    _id: req.params.assetId,
    organizationId,
  });
  if (!asset) throw new HttpError(404, "Asset not found");
  await getStorageService().delete(asset);
  await asset.deleteOne();
  res.status(204).send();
};
export const serveLocal = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const raw = req.params.splat;
  const relative = decodeURIComponent(
    Array.isArray(raw) ? raw.join("/") : String(raw ?? ""),
  );
  const file = path.resolve(uploadsRoot, relative);
  if (!file.startsWith(`${uploadsRoot}${path.sep}`))
    throw new HttpError(400, "Invalid file path");
  try {
    await readFile(file);
    res.sendFile(file);
  } catch {
    throw new HttpError(404, "File not found");
  }
};
