import { mkdir } from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.middleware.js";
import { env } from "../config/env.js";
import { uploadsRoot } from "../services/storage.service.js";
import * as controller from "../controllers/asset.controller.js";

const tempDirectory = path.join(uploadsRoot, "tmp");
void mkdir(tempDirectory, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, tempDirectory),
    filename: (_req, file, callback) =>
      callback(
        null,
        `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-")}`,
      ),
  }),
  limits: { fileSize: env.uploadMaxBytes, files: 1 },
  fileFilter: (_req, file, callback) =>
    callback(
      null,
      ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        file.mimetype,
      ),
    ),
});
const router = Router();
router.get("/file/*splat", controller.serveLocal);
router.use(requireAuth);
router.post("/", upload.single("file"), controller.upload);
router.delete("/:assetId", controller.remove);
export default router;
