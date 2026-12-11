import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { normalizeOrigin } from "../src/config/env.js";
import { signAuthToken, verifyAuthToken } from "../src/utils/auth-token.js";
import { createOtp, hashSecret } from "../src/utils/crypto.js";
import { signupSchema, otpSchema } from "../src/validators/auth.validators.js";

describe("authentication foundation", () => {
  it("generates a six-digit OTP and stores only its digestable representation", () => {
    const otp = createOtp();
    expect(otp).toMatch(/^\d{6}$/);
    expect(hashSecret(otp)).not.toBe(otp);
  });

  it("signs and verifies scoped JWT payloads", () => {
    const token = signAuthToken(
      { sub: "user-id", sid: "session-id", purpose: "access" },
      "5m",
    );
    expect(verifyAuthToken(token)).toMatchObject({
      sub: "user-id",
      sid: "session-id",
      purpose: "access",
    });
  });

  it("rejects malformed auth inputs", () => {
    expect(otpSchema.safeParse({ email: "invalid", otp: "12" }).success).toBe(
      false,
    );
    expect(
      signupSchema.safeParse({
        organizationName: "Acme",
        email: "owner@example.com",
        password: "short",
      }).success,
    ).toBe(false);
  });

  it("normalizes configured client URLs to origins", () => {
    expect(normalizeOrigin("https://event-platform-assignment-nine.vercel.app/"))
      .toBe("https://event-platform-assignment-nine.vercel.app");
  });

  it("exposes the API health endpoint without requiring authentication", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      service: "event-platform-api",
    });
  });

  it("protects the platform-admin session and dashboard endpoints", async () => {
    const dashboard = await request(app).get("/api/admin/overview");
    const adminSession = await request(app).get("/api/admin/auth/me");
    expect(dashboard.status).toBe(401);
    expect(adminSession.status).toBe(401);
  });

  it("protects organization-wide participant list and export endpoints", async () => {
    const list = await request(app).get("/api/participants");
    const csv = await request(app).get("/api/participants/csv");

    expect(list.status).toBe(401);
    expect(csv.status).toBe(401);
  });

  it("validates the separate platform-admin login payload", async () => {
    const response = await request(app)
      .post("/api/admin/auth/login")
      .send({ email: "not-an-email", password: "" });
    expect(response.status).toBe(400);
  });

  it("rejects malformed administrator OTPs before attempting verification", async () => {
    const response = await request(app)
      .post("/api/admin/auth/verify-otp")
      .send({ otp: "not-a-code" });
    expect(response.status).toBe(400);
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  it("clears the access cookie when signing out without a valid session", async () => {
    const response = await request(app)
      .post("/api/auth/logout")
      .set("Cookie", "event_access=expired-or-malformed");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ success: true });
    expect(response.headers["set-cookie"]).toEqual(
      expect.arrayContaining([expect.stringContaining("event_access=;")]),
    );
    expect(response.headers["set-cookie"]).toEqual(
      expect.arrayContaining([expect.stringContaining("Path=/")]),
    );
  });
});
