import { model, Schema } from "mongoose";
import type { ObjectId } from "../types/models.js";

export type AuthChallengeType =
  | "email_verification"
  | "password_reset"
  | "admin_login";

export interface AuthChallengeDocument {
  userId: ObjectId;
  email: string;
  type: AuthChallengeType;
  tokenHash: string;
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
  lastSentAt: Date;
  consumedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const authChallengeSchema = new Schema<AuthChallengeDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["email_verification", "password_reset", "admin_login"],
      required: true,
    },
    tokenHash: { type: String, required: true, select: false },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, min: 0, default: 0 },
    maxAttempts: { type: Number, min: 1, default: 5 },
    lastSentAt: { type: Date, required: true },
    consumedAt: Date,
  },
  { timestamps: true },
);

authChallengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
authChallengeSchema.index({ email: 1, type: 1, consumedAt: 1, createdAt: -1 });
export const AuthChallengeModel = model<AuthChallengeDocument>(
  "AuthChallenge",
  authChallengeSchema,
);
