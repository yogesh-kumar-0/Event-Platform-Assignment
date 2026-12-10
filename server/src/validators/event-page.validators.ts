import { z } from "zod";

const isLocalAssetPath = (value: string) => {
  const prefix = "/api/assets/file/";
  if (!value.startsWith(prefix)) return false;
  const relativePath = value.slice(prefix.length);
  if (!/^[a-zA-Z0-9._~-]+(?:(?:\/|%2f)[a-zA-Z0-9._~-]+)*$/i.test(relativePath))
    return false;
  return relativePath
    .replace(/%2f/gi, "/")
    .split("/")
    .every((segment) => segment !== "." && segment !== "..");
};
const imageUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (value) =>
      isLocalAssetPath(value) ||
      (/^https?:\/\//i.test(value) && z.string().url().safeParse(value).success),
    "Image URL must be an HTTP(S) URL or a local uploaded asset path",
  );
const item = z.object({
  title: z.string().trim().max(160).optional(),
  description: z.string().trim().max(1000).optional(),
  label: z.string().trim().max(100).optional(),
  value: z.string().trim().max(300).optional(),
  name: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  company: z.string().trim().max(120).optional(),
  question: z.string().trim().max(300).optional(),
  answer: z.string().trim().max(2000).optional(),
  imageUrl: imageUrlSchema.optional(),
});
const section = z.object({
  id: z.string().trim().min(1).max(80),
  type: z.enum([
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
  ]),
  order: z.number().int().min(0),
  heading: z.string().trim().max(200).optional(),
  body: z.string().trim().max(10_000).optional(),
  imageUrl: imageUrlSchema.optional(),
  items: z.array(item).max(30).optional(),
  cta: z
    .object({
      label: z.string().trim().max(80),
      url: z.string().url().max(500),
    })
    .optional(),
});
export const eventPageSchema = z
  .object({
    template: z.literal("editorial"),
    theme: z.object({
      primaryColor: z.string().regex(/^#[0-9a-f]{6}$/i),
      accentColor: z.string().regex(/^#[0-9a-f]{6}$/i),
      fontFamily: z.enum(["sans", "serif", "display"]),
    }),
    sections: z.array(section).max(20),
  })
  .superRefine((value, ctx) => {
    if (
      new Set(value.sections.map((item) => item.id)).size !==
      value.sections.length
    )
      ctx.addIssue({
        code: "custom",
        path: ["sections"],
        message: "Section IDs must be unique",
      });
  });
export type EventPageInput = z.infer<typeof eventPageSchema>;
