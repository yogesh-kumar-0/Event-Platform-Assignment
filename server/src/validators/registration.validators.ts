import { z } from "zod";
export const registrationSchema = z.object({
  participant: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().email(),
    phone: z.string().trim().max(30).optional(),
  }),
  ticketCategoryId: z.string().regex(/^[a-f\d]{24}$/i),
  answers: z.record(z.string(), z.unknown()).default({}),
  submissionKey: z.string().trim().min(8).max(200).optional(),
});
export type RegistrationInput = z.infer<typeof registrationSchema>;
