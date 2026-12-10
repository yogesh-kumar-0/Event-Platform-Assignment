import { Types } from "mongoose";
import { describe, expect, it, vi } from "vitest";
import { RegistrationFormModel } from "../src/models/registration-form.model.js";
import { ensureDefaultRegistrationForm } from "../src/services/registration-form.service.js";
import { registrationFormSchema } from "../src/validators/registration-form.validators.js";

describe("registration form validation", () => {
  it("creates the default form when an event has none", async () => {
    const eventId = new Types.ObjectId();
    const lean = vi.fn().mockResolvedValue(null);
    const findOneAndUpdate = vi
      .spyOn(RegistrationFormModel, "findOneAndUpdate")
      .mockReturnValue({ lean } as never);

    try {
      await ensureDefaultRegistrationForm(eventId);

      expect(findOneAndUpdate).toHaveBeenCalledTimes(1);
      const call = findOneAndUpdate.mock.calls[0]!;
      expect(call[0]).toEqual({ eventId });
      expect(call[1]!.$setOnInsert!).toMatchObject({
        eventId,
        submitLabel: "Register",
        fields: [
          { key: "full_name", type: "text", required: true },
          { key: "email", type: "email", required: true },
        ],
      });
      expect(call[2]).toMatchObject({
        upsert: true,
        returnDocument: "after",
      });
    } finally {
      findOneAndUpdate.mockRestore();
    }
  });

  it("accepts every supported field type", () => {
    const types = [
      "text",
      "textarea",
      "email",
      "phone",
      "number",
      "date",
      "select",
      "radio",
      "checkbox",
    ] as const;
    const result = registrationFormSchema.safeParse({
      submitLabel: "Register",
      confirmationMessage: "Thanks",
      fields: types.map((type, order) => ({
        key: `${type}_field`,
        label: type,
        type,
        required: false,
        order,
        options: ["select", "radio", "checkbox"].includes(type)
          ? [{ label: "One", value: "one" }]
          : undefined,
      })),
    });
    expect(result.success).toBe(true);
  });
  it("rejects duplicate keys and missing options", () => {
    const result = registrationFormSchema.safeParse({
      submitLabel: "Register",
      confirmationMessage: "Thanks",
      fields: [
        {
          key: "choice",
          label: "Choice",
          type: "select",
          required: true,
          order: 0,
        },
        {
          key: "choice",
          label: "Again",
          type: "text",
          required: false,
          order: 1,
        },
      ],
    });
    expect(result.success).toBe(false);
  });
  it("rejects duplicate option values", () => {
    const result = registrationFormSchema.safeParse({
      submitLabel: "Register",
      confirmationMessage: "Thanks",
      fields: [
        {
          key: "choice",
          label: "Choice",
          type: "radio",
          required: true,
          order: 0,
          options: [
            { label: "One", value: "same" },
            { label: "Two", value: "same" },
          ],
        },
      ],
    });
    expect(result.success).toBe(false);
  });
});
