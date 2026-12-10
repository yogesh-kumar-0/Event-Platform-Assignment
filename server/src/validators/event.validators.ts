import { z } from "zod";

const baseEventFields = {
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().max(20_000).optional(),
  category: z.string().trim().min(2).max(80),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  timezone: z.string().trim().min(1).max(80).default("UTC"),
  locationType: z.enum(["online", "offline"]),
  venue: z
    .object({
      name: z.string().trim().max(180).optional(),
      address: z.string().trim().max(240).optional(),
      city: z.string().trim().max(100).optional(),
      country: z.string().trim().max(100).optional(),
      onlineUrl: z.string().url().optional(),
    })
    .optional(),
  organizer: z.string().trim().min(2).max(120),
  contactEmail: z.string().email(),
  contactPhone: z.string().trim().max(30).optional(),
  capacity: z.coerce.number().int().min(1).max(1_000_000).default(100),
  bannerAssetId: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .optional(),
  logoAssetId: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .optional(),
  status: z.enum(["draft", "published"]).default("draft"),
};

const validateEventDates = (
  data: {
    startsAt?: Date | undefined;
    endsAt?: Date | undefined;
    locationType?: "online" | "offline" | undefined;
    venue?:
      { name?: string | undefined; onlineUrl?: string | undefined } | undefined;
  },
  ctx: z.RefinementCtx,
): void => {
  if (data.startsAt && data.endsAt && data.endsAt <= data.startsAt)
    ctx.addIssue({
      code: "custom",
      path: ["endsAt"],
      message: "End time must be after start time",
    });
  if (data.locationType === "offline" && !data.venue?.name)
    ctx.addIssue({
      code: "custom",
      path: ["venue", "name"],
      message: "Venue name is required for offline events",
    });
  if (data.locationType === "online" && !data.venue?.onlineUrl)
    ctx.addIssue({
      code: "custom",
      path: ["venue", "onlineUrl"],
      message: "Online URL is required for online events",
    });
};

export const createEventSchema = z
  .object(baseEventFields)
  .superRefine(validateEventDates);
export const updateEventSchema = z
  .object({
    ...baseEventFields,
    timezone: z.string().trim().min(1).max(80).optional(),
    capacity: z.coerce.number().int().min(1).max(1_000_000).optional(),
    status: z.enum(["draft", "published"]).optional(),
  })
  .partial()
  .superRefine(validateEventDates);
export const eventListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(["draft", "published", "cancelled", "completed"]).optional(),
});
