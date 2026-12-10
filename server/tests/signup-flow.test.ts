import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findUser: vi.fn(),
  findPendingSignup: vi.fn(),
  savePendingSignup: vi.fn(),
  createUser: vi.fn(),
  hashPassword: vi.fn(),
  sendVerificationOtp: vi.fn(),
}));

vi.mock("bcrypt", () => ({
  default: { hash: mocks.hashPassword },
}));

vi.mock("../src/models/user.model.js", () => ({
  UserModel: class MockUserModel {
    static findOne = mocks.findUser;

    constructor() {
      mocks.createUser();
    }
  },
}));

vi.mock("../src/models/pending-signup.model.js", () => ({
  PendingSignupModel: class MockPendingSignupModel {
    static findOne = mocks.findPendingSignup;

    static deleteOne = vi.fn();

    constructor(values: Record<string, unknown>) {
      Object.assign(this, values);
    }

    save() {
      return mocks.savePendingSignup(this);
    }
  },
}));

vi.mock("../src/models/organization.model.js", () => ({
  OrganizationModel: class MockOrganizationModel {},
}));

vi.mock("../src/models/auth-challenge.model.js", () => ({
  AuthChallengeModel: class MockAuthChallengeModel {},
}));

vi.mock("../src/models/session.model.js", () => ({
  SessionModel: class MockSessionModel {},
}));

vi.mock("../src/services/email.service.js", () => ({
  sendVerificationOtp: mocks.sendVerificationOtp,
  sendPasswordResetOtp: vi.fn(),
  sendAdminLoginOtp: vi.fn(),
  sendAccountVerifiedEmail: vi.fn(),
}));

vi.mock("../src/utils/auth-token.js", () => ({
  signAuthToken: vi.fn(),
  verifyAuthToken: vi.fn(),
}));

import { signup } from "../src/services/auth.service.js";

describe("organization signup verification", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.findUser.mockResolvedValue(null);
    mocks.findPendingSignup.mockReturnValue({
      select: vi.fn().mockResolvedValue(null),
    });
    mocks.savePendingSignup.mockImplementation(async (pending) => pending);
    mocks.hashPassword.mockResolvedValue("bcrypt-password-hash");
    mocks.sendVerificationOtp.mockResolvedValue(undefined);
  });

  it("sends a hashed OTP from a pending signup without creating the user first", async () => {
    await signup({
      organizationName: "Acme Events",
      email: "OWNER@example.com",
      password: "example-password",
    });

    expect(mocks.sendVerificationOtp).toHaveBeenCalledOnce();
    expect(mocks.createUser).not.toHaveBeenCalled();
    expect(mocks.savePendingSignup).toHaveBeenCalledTimes(2);
    const pendingCall = mocks.savePendingSignup.mock.calls[0]?.[0];
    if (typeof pendingCall !== "object" || pendingCall === null)
      throw new Error("Pending signup was not persisted");
    const pending = pendingCall as {
      email: string;
      passwordHash: string;
      otpHash: string;
      signupExpiresAt: Date;
    };
    const sentCall = mocks.sendVerificationOtp.mock.calls[0];
    if (!sentCall) throw new Error("Verification OTP was not sent");
    const [sentEmail, sentOtp] = sentCall as [string, string];
    expect(sentEmail).toBe("owner@example.com");
    expect(pending.passwordHash).toBe("bcrypt-password-hash");
    expect(pending.passwordHash).not.toBe("example-password");
    expect(pending.otpHash).not.toBe(sentOtp);
    expect(pending.signupExpiresAt.getTime()).toBeGreaterThan(Date.now());
  });
});
