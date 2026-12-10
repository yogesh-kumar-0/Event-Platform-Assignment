import { model, Schema } from "mongoose";
import type { ObjectId, RegistrationAnswer } from "../types/models.js";

export interface RegistrationDocument {
  organizationId: ObjectId;
  eventId: ObjectId;
  ticketCategoryId?: ObjectId;
  registrationId: string;
  submissionKey?: string;
  participant: { name: string; email: string; phone?: string };
  answers: RegistrationAnswer[];
  status: "confirmed" | "cancelled";
  registeredAt: Date;
  confirmedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const answerSchema = new Schema<RegistrationAnswer>(
  {
    fieldKey: { type: String, required: true },
    label: { type: String, required: true },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { _id: false },
);

const registrationSchema = new Schema<RegistrationDocument>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    ticketCategoryId: { type: Schema.Types.ObjectId, ref: "TicketCategory" },
    registrationId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    submissionKey: { type: String, trim: true, maxlength: 200, select: false },
    participant: {
      name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 120,
      },
      email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      },
      phone: { type: String, trim: true, maxlength: 30 },
    },
    answers: { type: [answerSchema], default: [] },
    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
      index: true,
    },
    registeredAt: { type: Date, default: Date.now, index: true },
    confirmedAt: Date,
  },
  { timestamps: true },
);

registrationSchema.index({ eventId: 1, registeredAt: -1 });
registrationSchema.index({ eventId: 1, "participant.email": 1 });
registrationSchema.index({ organizationId: 1, registeredAt: -1 });
registrationSchema.index({ ticketCategoryId: 1, status: 1 });
registrationSchema.index(
  { eventId: 1, submissionKey: 1 },
  { unique: true, sparse: true },
);
export const RegistrationModel = model<RegistrationDocument>(
  "Registration",
  registrationSchema,
);
