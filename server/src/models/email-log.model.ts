import { model, Schema } from "mongoose";
import type { ObjectId } from "../types/models.js";

export interface EmailLogDocument {
  organizationId?: ObjectId;
  eventId?: ObjectId;
  registrationId?: ObjectId;
  userId?: ObjectId;
  type:
    | "verification_otp"
    | "password_reset_otp"
    | "admin_login_otp"
    | "account_verified"
    | "registration_confirmation"
    | "registration_update";
  to: string;
  subject: string;
  status: "queued" | "sent" | "failed";
  providerMessageId?: string;
  errorMessage?: string;
  attempts: number;
  sentAt?: Date;
  nextAttemptAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const emailLogSchema = new Schema<EmailLogDocument>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization" },
    eventId: { type: Schema.Types.ObjectId, ref: "Event" },
    registrationId: { type: Schema.Types.ObjectId, ref: "Registration" },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    type: {
      type: String,
      enum: [
        "verification_otp",
        "password_reset_otp",
        "admin_login_otp",
        "account_verified",
        "registration_confirmation",
        "registration_update",
      ],
      required: true,
    },
    to: { type: String, required: true, lowercase: true, trim: true },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    status: {
      type: String,
      enum: ["queued", "sent", "failed"],
      default: "queued",
      index: true,
    },
    providerMessageId: String,
    errorMessage: String,
    attempts: { type: Number, min: 0, default: 0 },
    sentAt: Date,
    nextAttemptAt: Date,
  },
  { timestamps: true },
);

emailLogSchema.index({ status: 1, nextAttemptAt: 1 });
emailLogSchema.index({ eventId: 1, createdAt: -1 });
emailLogSchema.index({ registrationId: 1, createdAt: -1 });
export const EmailLogModel = model<EmailLogDocument>(
  "EmailLog",
  emailLogSchema,
);
