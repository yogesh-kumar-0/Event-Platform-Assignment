import { z } from "zod";

const ticketCategoryFields = {
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).optional(),
  capacity: z.coerce.number().int().min(1).max(1_000_000),
  registrationStartsAt: z.coerce.date().optional(),
  registrationEndsAt: z.coerce.date().optional(),
  status: z.enum(["active", "inactive"]).default("active"),
  metadata: z
    .object({
      color: z
        .string()
        .regex(/^#[0-9a-f]{6}$/i)
        .optional(),
      sortOrder: z.number().int().min(0).default(0),
    })
    .optional(),
};
const validateTicketDates = (
  value: z.infer<z.ZodObject<typeof ticketCategoryFields>>,
  ctx: z.RefinementCtx,
) => {
  if (
    value.registrationStartsAt &&
    value.registrationEndsAt &&
    value.registrationEndsAt <= value.registrationStartsAt
  )
    ctx.addIssue({
      code: "custom",
      path: ["registrationEndsAt"],
      message: "Registration end must be after registration start",
    });
};
export const ticketCategorySchema = z
  .object(ticketCategoryFields)
  .superRefine(validateTicketDates);
export const updateTicketCategorySchema = z
  .object(ticketCategoryFields)
  .partial()
  .superRefine((value, ctx) => {
    if (
      value.registrationStartsAt &&
      value.registrationEndsAt &&
      value.registrationEndsAt <= value.registrationStartsAt
    )
      ctx.addIssue({
        code: "custom",
        path: ["registrationEndsAt"],
        message: "Registration end must be after registration start",
      });
  });
export type TicketCategoryInput = z.infer<typeof ticketCategorySchema>;
