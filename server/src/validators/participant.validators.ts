import { z } from "zod";

export const participantQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  search: z.string().trim().max(120).optional(),
  ticketCategoryId: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .optional(),
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
});

export type ParticipantQuery = z.infer<typeof participantQuerySchema>;
