import { v2 as cloudinary } from "cloudinary";
import { mkdir, rm, rename } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { env } from "../config/env.js";

export interface StorageFile {
  path: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}
export interface StoredFile {
  provider: "local" | "cloudinary";
  storageKey: string;
  publicId?: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  metadata: { width?: number; height?: number; resourceType?: string };
}
export interface StorageService {
  upload(file: StorageFile, folder: string): Promise<StoredFile>;
  delete(
    asset: Pick<StoredFile, "provider" | "storageKey" | "publicId">,
  ): Promise<void>;
}

const root = path.resolve(process.cwd(), "server", "uploads");
export const uploadTempDirectory = env.isProduction
  ? path.join(tmpdir(), "event-platform-uploads")
  : path.join(root, "tmp");
const safeSegment = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .slice(0, 50) || "assets";
const extension = (file: StorageFile) => {
  const ext = path.extname(file.originalName).toLowerCase();
  return [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)
    ? ext
    : ".bin";
};
export class LocalStorageService implements StorageService {
  async upload(file: StorageFile, folder: string): Promise<StoredFile> {
    const relative = path.join(
      safeSegment(folder),
      `${randomUUID()}${extension(file)}`,
    );
    const destination = path.join(root, relative);
    await mkdir(path.dirname(destination), { recursive: true });
    await rename(file.path, destination);
    return {
      provider: "local",
      storageKey: relative.replaceAll("\\", "/"),
      url: `/api/assets/file/${relative.replaceAll("\\", "/")}`,
      mimeType: file.mimeType,
      sizeBytes: file.sizeBytes,
      metadata: { resourceType: "image" },
    };
  }
  async delete(asset: Pick<StoredFile, "storageKey">): Promise<void> {
    const target = path.resolve(root, asset.storageKey);
    if (!target.startsWith(`${root}${path.sep}`)) return;
    await rm(target, { force: true });
  }
}
export class CloudinaryStorageService implements StorageService {
  constructor() {
    if (env.cloudinaryUrl) cloudinary.config({ secure: true });
    else
      cloudinary.config({
        cloud_name: env.cloudinaryCloudName,
        api_key: env.cloudinaryApiKey,
        api_secret: env.cloudinaryApiSecret,
        secure: true,
      });
  }
  async upload(file: StorageFile, folder: string): Promise<StoredFile> {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: `event-platform/${safeSegment(folder)}`,
        resource_type: "image",
        use_filename: false,
        unique_filename: true,
      });
      return {
        provider: "cloudinary",
        storageKey: result.public_id,
        publicId: result.public_id,
        url: result.secure_url,
        mimeType: file.mimeType,
        sizeBytes: file.sizeBytes,
        metadata: {
          width: result.width,
          height: result.height,
          resourceType: result.resource_type,
        },
      };
    } finally {
      await rm(file.path, { force: true });
    }
  }
  async delete(asset: Pick<StoredFile, "publicId">): Promise<void> {
    if (asset.publicId)
      await cloudinary.uploader.destroy(asset.publicId, {
        resource_type: "image",
      });
  }
}
export const getStorageService = (): StorageService => {
  if (env.storageProvider === "cloudinary") {
    if (
      !env.cloudinaryUrl &&
      (!env.cloudinaryCloudName ||
        !env.cloudinaryApiKey ||
        !env.cloudinaryApiSecret)
    )
      throw new Error("Cloudinary storage is not configured");
    return new CloudinaryStorageService();
  }
  return new LocalStorageService();
};
export const uploadsRoot = root;
