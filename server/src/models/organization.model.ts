import { model, Schema } from "mongoose";
import type { ObjectId } from "../types/models.js";

export interface OrganizationDocument {
  name: string;
  slug: string;
  description?: string;
  logoAssetId?: ObjectId;
  contactEmail: string;
  phone?: string;
  website?: string;
  timezone: string;
  ownerId: ObjectId;
  settings: {
    defaultEventCapacity: number;
    defaultRegistrationWindowDays: number;
  };
  isActive: boolean;
  platformStatusUpdatedAt?: Date;
  platformStatusUpdatedBy?: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const organizationSchema = new Schema<OrganizationDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    description: { type: String, trim: true, maxlength: 2_000 },
    logoAssetId: { type: Schema.Types.ObjectId, ref: "UploadedAsset" },
    contactEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    phone: { type: String, trim: true, maxlength: 30 },
    website: { type: String, trim: true },
    timezone: { type: String, required: true, default: "UTC" },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    settings: {
      defaultEventCapacity: { type: Number, min: 1, default: 100 },
      defaultRegistrationWindowDays: { type: Number, min: 1, default: 30 },
    },
    isActive: { type: Boolean, default: true, index: true },
    platformStatusUpdatedAt: Date,
    platformStatusUpdatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export const OrganizationModel = model<OrganizationDocument>(
  "Organization",
  organizationSchema,
);
