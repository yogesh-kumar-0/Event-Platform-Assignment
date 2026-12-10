import { model, Schema } from "mongoose";
import type { FormField, ObjectId } from "../types/models.js";

export interface RegistrationFormDocument {
  eventId: ObjectId;
  fields: FormField[];
  submitLabel: string;
  confirmationMessage: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const formFieldSchema = new Schema<FormField>(
  {
    key: {
      type: String,
      required: true,
      trim: true,
      match: /^[a-z][a-z0-9_]*$/,
    },
    label: { type: String, required: true, trim: true, maxlength: 120 },
    type: {
      type: String,
      enum: [
        "text",
        "email",
        "phone",
        "number",
        "date",
        "select",
        "radio",
        "checkbox",
        "textarea",
      ],
      required: true,
    },
    required: { type: Boolean, default: false },
    order: { type: Number, required: true, min: 0 },
    placeholder: { type: String, maxlength: 200 },
    options: {
      type: [
        {
          label: { type: String, required: true, trim: true, maxlength: 120 },
          value: { type: String, required: true, trim: true, maxlength: 120 },
        },
      ],
      default: [],
    },
    validation: { min: Number, max: Number, pattern: String },
  },
  { _id: true },
);

const registrationFormSchema = new Schema<RegistrationFormDocument>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      unique: true,
    },
    fields: { type: [formFieldSchema], default: [] },
    submitLabel: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "Register",
    },
    confirmationMessage: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "Registration received.",
    },
    version: { type: Number, min: 1, default: 1 },
  },
  { timestamps: true },
);

export const RegistrationFormModel = model<RegistrationFormDocument>(
  "RegistrationForm",
  registrationFormSchema,
);
