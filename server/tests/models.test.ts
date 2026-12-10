import { describe, expect, it } from "vitest";
import { EventModel } from "../src/models/event.model.js";
import { AuthChallengeModel } from "../src/models/auth-challenge.model.js";
import { EmailLogModel } from "../src/models/email-log.model.js";
import { PendingSignupModel } from "../src/models/pending-signup.model.js";
import { RegistrationModel } from "../src/models/registration.model.js";
import { TicketCategoryModel } from "../src/models/ticket-category.model.js";
import {
  isLegacyUsernameUniqueIndex,
  UserModel,
} from "../src/models/user.model.js";

describe("Mongoose model architecture", () => {
  it("rejects events whose end is before their start", async () => {
    const event = new EventModel({
      organizationId: "507f1f77bcf86cd799439011",
      createdBy: "507f1f77bcf86cd799439012",
      title: "Invalid event",
      slug: "invalid-event",
      startsAt: new Date("2026-01-02"),
      endsAt: new Date("2026-01-01"),
      capacity: 10,
    });
    await expect(event.validate()).rejects.toThrow(
      "Event end must be after event start",
    );
  });

  it("rejects ticket allocations over category capacity", async () => {
    const ticket = new TicketCategoryModel({
      eventId: "507f1f77bcf86cd799439011",
      name: "General",
      slug: "general",
      capacity: 10,
      allocatedCount: 11,
    });
    await expect(ticket.validate()).rejects.toThrow(
      "Allocated count cannot exceed ticket capacity",
    );
  });

  it("requires a unique registration identifier field and keeps answers embedded", () => {
    const registrationPath = RegistrationModel.schema.path("registrationId");
    expect(registrationPath.options.required).toBe(true);
    expect(registrationPath.options.unique).toBe(true);
    expect(RegistrationModel.schema.path("answers")).toBeDefined();
  });

  it("supports a platform-admin identity without an organization", async () => {
    const admin = new UserModel({
      name: "Platform Administrator",
      email: "admin@example.com",
      passwordHash: "hashed-password",
      role: "platform_admin",
      emailVerified: true,
      profileCompleted: true,
    });
    await expect(admin.validate()).resolves.toBeUndefined();
  });

  it("only identifies the obsolete single-field username unique index", () => {
    expect(
      isLegacyUsernameUniqueIndex({
        name: "username_1",
        key: { username: 1 },
        unique: true,
      }),
    ).toBe(true);
    expect(
      isLegacyUsernameUniqueIndex({
        name: "email_1",
        key: { email: 1 },
        unique: true,
      }),
    ).toBe(false);
    expect(
      isLegacyUsernameUniqueIndex({
        name: "username_1",
        key: { username: 1 },
      }),
    ).toBe(false);
  });

  it("supports hashed OTP challenges and delivery logs for admin sign-in", async () => {
    const challenge = new AuthChallengeModel({
      userId: "507f1f77bcf86cd799439011",
      email: "admin@example.com",
      type: "admin_login",
      tokenHash: "hashed-otp",
      expiresAt: new Date(Date.now() + 60_000),
      lastSentAt: new Date(),
    });
    const emailLog = new EmailLogModel({
      type: "admin_login_otp",
      to: "admin@example.com",
      subject: "Administrator sign-in code",
      status: "sent",
      attempts: 1,
    });
    await expect(challenge.validate()).resolves.toBeUndefined();
    await expect(emailLog.validate()).resolves.toBeUndefined();
  });

  it("stores an expiring pending signup with a hashed OTP before account creation", async () => {
    const pending = new PendingSignupModel({
      organizationName: "Acme Events",
      email: "owner@example.com",
      passwordHash: "bcrypt-hash",
      otpHash: "otp-hash",
      otpExpiresAt: new Date(Date.now() + 10 * 60_000),
      signupExpiresAt: new Date(Date.now() + 24 * 60 * 60_000),
      lastSentAt: new Date(),
    });
    await expect(pending.validate()).resolves.toBeUndefined();
    expect(PendingSignupModel.schema.path("passwordHash").options.select).toBe(
      false,
    );
    expect(PendingSignupModel.schema.path("otpHash").options.select).toBe(
      false,
    );
    expect(
      PendingSignupModel.schema
        .indexes()
        .some(([fields, options]) => fields.signupExpiresAt === 1 && options?.expireAfterSeconds === 0),
    ).toBe(true);
  });

  it("defines the primary query indexes", () => {
    const eventIndexes = EventModel.schema
      .indexes()
      .map(([fields]) => Object.keys(fields).join(","));
    const registrationIndexes = RegistrationModel.schema
      .indexes()
      .map(([fields]) => Object.keys(fields).join(","));
    expect(eventIndexes).toContain("organizationId,status,startsAt");
    expect(registrationIndexes).toContain("eventId,registeredAt");
    expect(registrationIndexes).toContain("eventId,participant.email");
  });
});
