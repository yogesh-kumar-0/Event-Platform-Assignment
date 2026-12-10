import { describe, expect, it } from "vitest";
import {
  adminEventListSchema,
  adminOtpSchema,
  adminOrganizationListSchema,
  takeDownEventSchema,
} from "../src/validators/admin.validators.js";

describe("platform-admin request validation", () => {
  it("applies safe pagination defaults to organization and event lists", () => {
    expect(adminOrganizationListSchema.parse({})).toMatchObject({
      page: 1,
      pageSize: 10,
      status: "all",
    });
    expect(
      adminEventListSchema.safeParse({ page: "0", pageSize: "1000" }).success,
    ).toBe(false);
  });

  it("requires a meaningful moderation reason", () => {
    expect(takeDownEventSchema.safeParse({ reason: "Too short" }).success).toBe(
      false,
    );
    expect(
      takeDownEventSchema.safeParse({
        reason: "Violates the platform event policy",
      }).success,
    ).toBe(true);
  });

  it("accepts only six-digit administrator verification codes", () => {
    expect(adminOtpSchema.safeParse({ otp: "123456" }).success).toBe(true);
    expect(adminOtpSchema.safeParse({ otp: "12x456" }).success).toBe(false);
  });
});
