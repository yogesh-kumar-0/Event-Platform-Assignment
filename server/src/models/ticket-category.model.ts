import { model, Schema } from "mongoose";
import type { ObjectId } from "../types/models.js";

export interface TicketCategoryDocument {
  eventId: ObjectId;
  name: string;
  slug: string;
  description?: string;
  capacity: number;
  allocatedCount: number;
  registrationStartsAt?: Date;
  registrationEndsAt?: Date;
  status: "active" | "inactive";
  metadata: { color?: string; sortOrder: number };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ticketCategorySchema = new Schema<TicketCategoryDocument>(
  {
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    description: { type: String, trim: true, maxlength: 500 },
    capacity: { type: Number, required: true, min: 1 },
    allocatedCount: { type: Number, min: 0, default: 0 },
    registrationStartsAt: Date,
    registrationEndsAt: Date,
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
    metadata: {
      color: String,
      sortOrder: { type: Number, min: 0, default: 0 },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

ticketCategorySchema.index({ eventId: 1, slug: 1 }, { unique: true });
ticketCategorySchema.index({
  eventId: 1,
  isActive: 1,
  "metadata.sortOrder": 1,
});
ticketCategorySchema.pre("validate", function () {
  if (this.allocatedCount > this.capacity)
    this.invalidate(
      "allocatedCount",
      "Allocated count cannot exceed ticket capacity",
    );
  if (
    this.registrationStartsAt &&
    this.registrationEndsAt &&
    this.registrationEndsAt <= this.registrationStartsAt
  )
    this.invalidate(
      "registrationEndsAt",
      "Registration end must be after registration start",
    );
});

export const TicketCategoryModel = model<TicketCategoryDocument>(
  "TicketCategory",
  ticketCategorySchema,
);
