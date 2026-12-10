import { model, Schema } from "mongoose";
import type {
  LandingPageItem,
  LandingPageSection,
  LandingPageSectionType,
  ObjectId,
} from "../types/models.js";

export interface EventPageDocument {
  eventId: ObjectId;
  sections: LandingPageSection[];
  template: "editorial";
  theme: {
    primaryColor: string;
    accentColor: string;
    fontFamily: "sans" | "serif" | "display";
  };
  seo: { title?: string; description?: string; imageAssetId?: ObjectId };
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const itemSchema = new Schema<LandingPageItem>(
  {
    title: String,
    description: String,
    label: String,
    value: String,
    name: String,
    role: String,
    company: String,
    question: String,
    answer: String,
    imageUrl: String,
  },
  { _id: false },
);
const sectionSchema = new Schema<LandingPageSection>(
  {
    id: { type: String, required: true, trim: true, maxlength: 80 },
    type: {
      type: String as unknown as typeof Schema.Types.String,
      enum: [
        "hero",
        "highlights",
        "about",
        "schedule",
        "speakers",
        "sponsors",
        "venue",
        "faq",
        "contact",
        "image",
      ] satisfies LandingPageSectionType[],
      required: true,
    },
    order: { type: Number, required: true, min: 0 },
    heading: { type: String, trim: true, maxlength: 200 },
    body: { type: String, trim: true, maxlength: 10_000 },
    imageAssetId: { type: Schema.Types.ObjectId, ref: "UploadedAsset" },
    imageUrl: { type: String, trim: true, maxlength: 2000 },
    cta: {
      label: { type: String, trim: true, maxlength: 80 },
      url: { type: String, trim: true, maxlength: 500 },
    },
    items: { type: [itemSchema], default: [] },
  },
  { _id: true },
);

const eventPageSchema = new Schema<EventPageDocument>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      unique: true,
    },
    template: { type: String, enum: ["editorial"], default: "editorial" },
    theme: {
      primaryColor: {
        type: String,
        required: true,
        match: /^#[0-9a-f]{6}$/i,
        default: "#1d4ed8",
      },
      accentColor: {
        type: String,
        required: true,
        match: /^#[0-9a-f]{6}$/i,
        default: "#0f172a",
      },
      fontFamily: {
        type: String,
        enum: ["sans", "serif", "display"],
        default: "sans",
      },
    },
    sections: { type: [sectionSchema], default: [] },
    seo: {
      title: { type: String, maxlength: 160 },
      description: { type: String, maxlength: 320 },
      imageAssetId: { type: Schema.Types.ObjectId, ref: "UploadedAsset" },
    },
    version: { type: Number, min: 1, default: 1 },
  },
  { timestamps: true },
);

export const EventPageModel = model<EventPageDocument>(
  "EventPage",
  eventPageSchema,
);
