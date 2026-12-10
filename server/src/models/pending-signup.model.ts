import { model, Schema } from "mongoose";
import type { ObjectId } from "../types/models.js";

export interface PendingSignupDocument {
  email: string;
  organizationName: string;
  phone?: string;
  passwordHash: string;
  description?: string;
  logoAssetId?: ObjectId;
  otpHash: string;
  otpExpiresAt: Date;
  signupExpiresAt: Date;
  attempts: number;
  maxAttempts: number;
  lastSentAt: Date;
  consumedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const pendingSignupSchema = new Schema<PendingSignupDocument>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    organizationName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    phone: { type: String, trim: true, maxlength: 30 },
    passwordHash: { type: String, required: true, select: false },
    description: { type: String, trim: true, maxlength: 2_000 },
    logoAssetId: { type: Schema.Types.ObjectId, ref: "UploadedAsset" },
    otpHash: { type: String, required: true, select: false },
    otpExpiresAt: { type: Date, required: true },
    signupExpiresAt: { type: Date, required: true },
    attempts: { type: Number, min: 0, default: 0 },
    maxAttempts: { type: Number, min: 1, default: 5 },
    lastSentAt: { type: Date, required: true },
    consumedAt: Date,
  },
  { timestamps: true },
);

pendingSignupSchema.index(
  { signupExpiresAt: 1 },
  { expireAfterSeconds: 0 },
);

export const PendingSignupModel = model<PendingSignupDocument>(
  "PendingSignup",
  pendingSignupSchema,
);
