import type { Types } from "mongoose";

export type ObjectId = Types.ObjectId;

export type EventStatus = "draft" | "published" | "cancelled" | "completed";
export type UserRole = "owner" | "admin" | "member" | "platform_admin";
export type StorageProvider = "local" | "cloudinary";

export type LandingPageSectionType =
  | "hero"
  | "highlights"
  | "about"
  | "schedule"
  | "speakers"
  | "sponsors"
  | "venue"
  | "faq"
  | "contact"
  | "image";
export interface LandingPageItem {
  title?: string;
  description?: string;
  label?: string;
  value?: string;
  name?: string;
  role?: string;
  company?: string;
  question?: string;
  answer?: string;
  imageUrl?: string;
}
export interface LandingPageSection {
  id: string;
  type: LandingPageSectionType;
  order: number;
  heading?: string;
  body?: string;
  imageAssetId?: ObjectId;
  cta?: { label: string; url: string };
  imageUrl?: string;
  items?: LandingPageItem[];
}

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface FormField {
  key: string;
  label: string;
  type:
    | "text"
    | "textarea"
    | "email"
    | "phone"
    | "number"
    | "date"
    | "select"
    | "radio"
    | "checkbox";
  required: boolean;
  order: number;
  placeholder?: string;
  options?: FormFieldOption[];
  validation?: { min?: number; max?: number; pattern?: string };
}

export interface RegistrationAnswer {
  fieldKey: string;
  label: string;
  value: unknown;
}
