import { model, Schema } from "mongoose";
import type { ObjectId, StorageProvider } from "../types/models.js";

export interface UploadedAssetDocument {
  organizationId: ObjectId;
  uploadedBy: ObjectId;
  provider: StorageProvider;
  publicId?: string;
  storageKey: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  metadata: { width?: number; height?: number; resourceType?: string };
  originalName?: string;
  createdAt: Date;
  updatedAt: Date;
}

const uploadedAssetSchema = new Schema<UploadedAssetDocument>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    provider: { type: String, enum: ["local", "cloudinary"], required: true },
    publicId: { type: String, trim: true },
    storageKey: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    mimeType: {
      type: String,
      required: true,
      match: /^(image|application|text)\//,
    },
    sizeBytes: { type: Number, required: true, min: 1 },
    metadata: { width: Number, height: Number, resourceType: String },
    originalName: { type: String, trim: true, maxlength: 255 },
  },
  { timestamps: true },
);

uploadedAssetSchema.index({ organizationId: 1, createdAt: -1 });
uploadedAssetSchema.index({ provider: 1, publicId: 1 }, { sparse: true });
export const UploadedAssetModel = model<UploadedAssetDocument>(
  "UploadedAsset",
  uploadedAssetSchema,
);
