import { z } from "zod";

const email = z.string().trim().email().max(254);
const password = z.string().min(8).max(128);
export const signupSchema = z.object({
  organizationName: z.string().trim().min(2).max(120),
  email,
  phone: z.string().trim().max(30).optional(),
  password,
  description: z.string().trim().max(2_000).optional(),
  logoAssetId: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .optional(),
});
export const loginSchema = z.object({ email, password });
export const emailSchema = z.object({ email });
export const otpSchema = z.object({ email, otp: z.string().regex(/^\d{6}$/) });
export const resetSchema = z.object({ password });
export const completeProfileSchema = z.object({
  organizationName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).optional(),
  description: z.string().trim().max(2_000).optional(),
});
