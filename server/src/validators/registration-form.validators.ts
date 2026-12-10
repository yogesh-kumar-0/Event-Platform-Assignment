import { z } from "zod";

const optionSchema = z.object({
  label: z.string().trim().min(1).max(120),
  value: z.string().trim().min(1).max(120),
});
const fieldSchema = z
  .object({
    key: z
      .string()
      .regex(
        /^[a-z][a-z0-9_]*$/,
        "Use lowercase letters, numbers and underscores",
      ),
    label: z.string().trim().min(1).max(120),
    type: z.enum([
      "text",
      "textarea",
      "email",
      "phone",
      "number",
      "date",
      "select",
      "radio",
      "checkbox",
    ]),
    required: z.boolean(),
    order: z.number().int().min(0),
    placeholder: z.string().trim().max(200).optional(),
    options: z.array(optionSchema).max(50).optional(),
    validation: z
      .object({
        min: z.number().optional(),
        max: z.number().optional(),
        pattern: z.string().max(300).optional(),
      })
      .optional(),
  })
  .superRefine((field, ctx) => {
    if (
      ["select", "radio", "checkbox"].includes(field.type) &&
      (!field.options || field.options.length < 1)
    )
      ctx.addIssue({
        code: "custom",
        path: ["options"],
        message: "This field type requires at least one option",
      });
    if (
      field.options &&
      new Set(field.options.map((option) => option.value)).size !==
        field.options.length
    )
      ctx.addIssue({
        code: "custom",
        path: ["options"],
        message: "Option values must be unique",
      });
    if (
      field.validation?.min !== undefined &&
      field.validation?.max !== undefined &&
      field.validation.min > field.validation.max
    )
      ctx.addIssue({
        code: "custom",
        path: ["validation", "max"],
        message: "Maximum must be greater than minimum",
      });
  });
export const registrationFormSchema = z
  .object({
    submitLabel: z.string().trim().min(1).max(80),
    confirmationMessage: z.string().trim().min(1).max(500),
    fields: z.array(fieldSchema).max(30),
  })
  .superRefine((form, ctx) => {
    if (
      new Set(form.fields.map((field) => field.key)).size !== form.fields.length
    )
      ctx.addIssue({
        code: "custom",
        path: ["fields"],
        message: "Field keys must be unique",
      });
  });
export type RegistrationFormInput = z.infer<typeof registrationFormSchema>;
