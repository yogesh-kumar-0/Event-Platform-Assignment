import { z } from "zod";

const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(120).default(""),
};

export const adminLoginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export const adminOtpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/),
});

export const adminOrganizationListSchema = z.object({
  ...pagination,
  status: z.enum(["all", "active", "inactive"]).default("all"),
});

export const adminEventListSchema = z.object({
  ...pagination,
  status: z
    .enum(["all", "draft", "published", "cancelled", "completed"])
    .default("all"),
});

export const organizationStatusSchema = z.object({
  isActive: z.boolean(),
});

export const takeDownEventSchema = z.object({
  reason: z.string().trim().min(10).max(1_000),
});
