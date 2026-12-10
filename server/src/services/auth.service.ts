import bcrypt from "bcrypt";
import { Types } from "mongoose";
import { OrganizationModel } from "../models/organization.model.js";
import { UserModel } from "../models/user.model.js";
import {
  AuthChallengeModel,
  type AuthChallengeType,
} from "../models/auth-challenge.model.js";
import { PendingSignupModel } from "../models/pending-signup.model.js";
import { SessionModel } from "../models/session.model.js";
import {
  sendAccountVerifiedEmail,
  sendAdminLoginOtp,
  sendPasswordResetOtp,
  sendVerificationOtp,
} from "./email.service.js";
import { createOtp, hashSecret } from "../utils/crypto.js";
import { signAuthToken, verifyAuthToken } from "../utils/auth-token.js";
import { HttpError } from "../utils/http-error.js";

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_COOLDOWN_MS = 60 * 1000;
const PENDING_SIGNUP_TTL_MS = 24 * 60 * 60 * 1000;
const BCRYPT_ROUNDS = 12;

const isDuplicateKeyError = (error: unknown): boolean =>
  error !== null &&
  typeof error === "object" &&
  "code" in error &&
  error.code === 11000;

const issueChallenge = async (
  userId: Types.ObjectId,
  email: string,
  type: AuthChallengeType,
): Promise<void> => {
  const latest = await AuthChallengeModel.findOne({
    userId,
    type,
    consumedAt: null,
  }).sort({ createdAt: -1 });
  if (latest && Date.now() - latest.lastSentAt.getTime() < OTP_COOLDOWN_MS)
    throw new HttpError(429, "Please wait before requesting another code");
  await AuthChallengeModel.updateMany(
    { userId, type, consumedAt: null },
    { $set: { consumedAt: new Date() } },
  );
  const otp = createOtp();
  const challenge = await AuthChallengeModel.create({
    userId,
    email,
    type,
    tokenHash: hashSecret(otp),
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
    lastSentAt: new Date(),
    maxAttempts: 5,
  });
  try {
    if (type === "email_verification") await sendVerificationOtp(email, otp);
    else if (type === "password_reset") await sendPasswordResetOtp(email, otp);
    else await sendAdminLoginOtp(email, otp);
  } catch (error) {
    await AuthChallengeModel.deleteOne({ _id: challenge._id });
    throw error;
  }
};

const ensureChallenge = async (
  userId: Types.ObjectId,
  email: string,
  type: AuthChallengeType,
): Promise<void> => {
  const activeChallenge = await AuthChallengeModel.exists({
    userId,
    type,
    consumedAt: null,
    expiresAt: { $gt: new Date() },
    attempts: { $lt: 5 },
  });
  if (!activeChallenge) await issueChallenge(userId, email, type);
};

export const consumeOtpChallenge = async (
  userId: Types.ObjectId,
  type: AuthChallengeType,
  otp: string,
  errorMessage: string,
): Promise<void> => {
  const challenge = await AuthChallengeModel.findOne({
    userId,
    type,
    consumedAt: null,
    expiresAt: { $gt: new Date() },
    attempts: { $lt: 5 },
  })
    .select("+tokenHash")
    .sort({ createdAt: -1 });
  if (!challenge) throw new HttpError(400, errorMessage);
  if (hashSecret(otp) !== challenge.tokenHash) {
    await AuthChallengeModel.updateOne(
      { _id: challenge._id, consumedAt: null, attempts: { $lt: 5 } },
      { $inc: { attempts: 1 } },
    );
    throw new HttpError(400, errorMessage);
  }
  const consumed = await AuthChallengeModel.updateOne(
    {
      _id: challenge._id,
      consumedAt: null,
      expiresAt: { $gt: new Date() },
      attempts: { $lt: 5 },
    },
    { $set: { consumedAt: new Date() } },
  );
  if (consumed.modifiedCount !== 1) throw new HttpError(400, errorMessage);
};

export const issueAdminLoginOtp = (
  userId: Types.ObjectId,
  email: string,
): Promise<void> => ensureChallenge(userId, email, "admin_login");

export const resendAdminLoginOtp = (
  userId: Types.ObjectId,
  email: string,
): Promise<void> => issueChallenge(userId, email, "admin_login");

export const ensureEmailVerificationOtp = (
  userId: Types.ObjectId,
  email: string,
): Promise<void> => ensureChallenge(userId, email, "email_verification");

export interface SignupInput {
  organizationName: string;
  email: string;
  phone?: string;
  password: string;
  description?: string;
  logoAssetId?: string;
}

const issuePendingSignupOtp = async (
  pending: InstanceType<typeof PendingSignupModel>,
): Promise<void> => {
  const now = new Date();
  const otp = createOtp();
  pending.otpHash = hashSecret(otp);
  pending.otpExpiresAt = new Date(now.getTime() + OTP_TTL_MS);
  pending.lastSentAt = now;
  pending.attempts = 0;
  await pending.save();
  try {
    await sendVerificationOtp(pending.email, otp);
  } catch (error) {
    try {
      pending.otpExpiresAt = new Date(0);
      pending.lastSentAt = new Date(0);
      await pending.save();
    } catch (cleanupError) {
      console.error("Unable to invalidate undelivered signup OTP", cleanupError);
    }
    throw error;
  }
};

export const signup = async (input: SignupInput): Promise<void> => {
  const email = input.email.toLowerCase();
  const existingUser = await UserModel.findOne({ email });
  if (existingUser) {
    if (existingUser.emailVerified)
      throw new HttpError(409, "An account with this email already exists");
    await ensureEmailVerificationOtp(existingUser._id, existingUser.email);
    return;
  }

  const now = new Date();
  let pending = await PendingSignupModel.findOne({ email }).select(
    "+otpHash",
  );
  if (pending?.consumedAt)
    throw new HttpError(409, "Email verification is already being completed");
  if (pending && pending.signupExpiresAt <= now) {
    await PendingSignupModel.deleteOne({ _id: pending._id });
    pending = null;
  }
  if (
    pending &&
    pending.otpExpiresAt > now &&
    pending.attempts < pending.maxAttempts &&
    now.getTime() - pending.lastSentAt.getTime() < OTP_COOLDOWN_MS
  )
    return;

  if (!pending) {
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    pending = new PendingSignupModel({
      organizationName: input.organizationName,
      email,
      passwordHash,
      signupExpiresAt: new Date(now.getTime() + PENDING_SIGNUP_TTL_MS),
      otpHash: hashSecret(createOtp()),
      otpExpiresAt: new Date(0),
      lastSentAt: new Date(0),
    });
    if (input.phone) pending.phone = input.phone;
    if (input.description) pending.description = input.description;
    if (input.logoAssetId)
      pending.logoAssetId = new Types.ObjectId(input.logoAssetId);
    try {
      await pending.save();
    } catch (error) {
      if (isDuplicateKeyError(error))
        throw new HttpError(
          409,
          "A signup request is already in progress for this email",
        );
      throw error;
    }
  }

  await issuePendingSignupOtp(pending);
};

const verifyPendingSignup = async (
  pending: InstanceType<typeof PendingSignupModel>,
  otp: string,
): Promise<UserDocumentResult & { profileCompleted: boolean }> => {
  const now = new Date();
  const invalidMessage = "Verification code is invalid or expired";
  if (
    pending.consumedAt ||
    pending.signupExpiresAt <= now ||
    pending.otpExpiresAt <= now ||
    pending.attempts >= pending.maxAttempts
  )
    throw new HttpError(400, invalidMessage);

  if (hashSecret(otp) !== pending.otpHash) {
    await PendingSignupModel.updateOne(
      {
        _id: pending._id,
        otpHash: pending.otpHash,
        consumedAt: null,
        attempts: { $lt: pending.maxAttempts },
      },
      { $inc: { attempts: 1 } },
    );
    throw new HttpError(400, invalidMessage);
  }

  const claimed = await PendingSignupModel.updateOne(
    {
      _id: pending._id,
      otpHash: pending.otpHash,
      consumedAt: null,
      otpExpiresAt: { $gt: now },
      signupExpiresAt: { $gt: now },
      attempts: { $lt: pending.maxAttempts },
    },
    { $set: { consumedAt: now } },
  );
  if (claimed.modifiedCount !== 1) throw new HttpError(400, invalidMessage);

  const user = new UserModel({
    name: pending.organizationName,
    email: pending.email,
    passwordHash: pending.passwordHash,
    role: "owner",
    emailVerified: true,
    profileCompleted: true,
  });
  if (pending.phone) user.phone = pending.phone;

  const organizationId = new Types.ObjectId();
  try {
    await user.save();
    const organizationSlug =
      pending.organizationName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "organization";
    const organization = new OrganizationModel({
      _id: organizationId,
      name: pending.organizationName,
      slug: `${organizationSlug}-${user.id.slice(-6)}`,
      contactEmail: pending.email,
      ownerId: user._id,
    });
    if (pending.description) organization.description = pending.description;
    if (pending.logoAssetId)
      organization.logoAssetId = pending.logoAssetId;
    if (pending.phone) organization.phone = pending.phone;
    await organization.save();
    const linkedUser = await UserModel.updateOne(
      { _id: user._id },
      { $set: { organizationId: organization._id } },
    );
    if (linkedUser.modifiedCount !== 1)
      throw new Error("Unable to link the organization owner");
  } catch (error) {
    await Promise.all([
      OrganizationModel.deleteOne({ _id: organizationId }),
      UserModel.deleteOne({ _id: user._id }),
      PendingSignupModel.updateOne(
        { _id: pending._id },
        {
          $set: {
            consumedAt: null,
            otpExpiresAt: new Date(0),
            lastSentAt: new Date(0),
          },
        },
      ),
    ]);
    if (isDuplicateKeyError(error))
      throw new HttpError(409, "An account with this email already exists");
    throw error;
  }

  await PendingSignupModel.deleteOne({ _id: pending._id });
  await sendAccountVerifiedEmail(user.email, user.name);
  return {
    id: user.id,
    email: user.email,
    profileCompleted: user.profileCompleted,
  };
};

export const verifyEmail = async (
  emailInput: string,
  otp: string,
): Promise<UserDocumentResult & { profileCompleted: boolean }> => {
  const email = emailInput.toLowerCase();
  const pendingSignup = await PendingSignupModel.findOne({ email }).select(
    "+otpHash +passwordHash",
  );
  if (pendingSignup) return verifyPendingSignup(pendingSignup, otp);

  const user = await UserModel.findOne({ email });
  if (!user) throw new HttpError(400, "Invalid verification request");
  await consumeOtpChallenge(
    user._id,
    "email_verification",
    otp,
    "Verification code is invalid or expired",
  );
  await UserModel.updateOne(
    { _id: user._id },
    { $set: { emailVerified: true } },
  );
  await sendAccountVerifiedEmail(user.email, user.name);
  return {
    id: user.id,
    email: user.email,
    profileCompleted: user.profileCompleted,
  };
};

export const resendVerification = async (emailInput: string): Promise<void> => {
  const email = emailInput.toLowerCase();
  const pending = await PendingSignupModel.findOne({ email }).select(
    "+otpHash",
  );
  if (pending && pending.signupExpiresAt > new Date()) {
    if (pending.consumedAt) return;
    if (
      pending.otpExpiresAt > new Date() &&
      Date.now() - pending.lastSentAt.getTime() < OTP_COOLDOWN_MS
    )
      throw new HttpError(429, "Please wait before requesting another code");
    await issuePendingSignupOtp(pending);
    return;
  }
  const user = await UserModel.findOne({ email });
  if (user && !user.emailVerified)
    await issueChallenge(user._id, user.email, "email_verification");
};

export const login = async (
  emailInput: string,
  password: string,
): Promise<UserDocumentResult> => {
  const user = await UserModel.findOne({
    email: emailInput.toLowerCase(),
  }).select("+passwordHash");
  if (
    !user?.passwordHash ||
    !(await bcrypt.compare(password, user.passwordHash))
  )
    throw new HttpError(401, "Invalid email or password");
  if (user.role === "platform_admin")
    throw new HttpError(
      403,
      "Use the platform administrator sign-in page",
    );
  if (!user.emailVerified)
    throw new HttpError(403, "Please verify your email before logging in");
  if (user.organizationId) {
    const organization = await OrganizationModel.findById(
      user.organizationId,
    ).select("isActive");
    if (!organization?.isActive)
      throw new HttpError(403, "This organization account is inactive");
  }
  await UserModel.updateOne(
    { _id: user._id },
    { $set: { lastLoginAt: new Date() } },
  );
  return { id: user.id, email: user.email };
};

export interface UserDocumentResult {
  id: string;
  email: string;
}

export const createSession = async (
  userId: string,
): Promise<{ token: string; sessionId: string }> => {
  const sessionId = new Types.ObjectId();
  const token = signAuthToken({
    sub: userId,
    sid: sessionId.toString(),
    purpose: "access",
  });
  await SessionModel.create({
    _id: sessionId,
    userId,
    tokenHash: hashSecret(token),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });
  return { token, sessionId: sessionId.toString() };
};

export const revokeSession = async (sessionId: string): Promise<void> => {
  await SessionModel.updateOne(
    { _id: sessionId },
    { $set: { revokedAt: new Date() } },
  );
};

export const requestPasswordReset = async (
  emailInput: string,
): Promise<void> => {
  const user = await UserModel.findOne({ email: emailInput.toLowerCase() });
  if (user) await issueChallenge(user._id, user.email, "password_reset");
};

export const verifyPasswordReset = async (
  emailInput: string,
  otp: string,
): Promise<string> => {
  const user = await UserModel.findOne({ email: emailInput.toLowerCase() });
  if (!user) throw new HttpError(400, "Invalid reset request");
  await consumeOtpChallenge(
    user._id,
    "password_reset",
    otp,
    "Reset code is invalid or expired",
  );
  return signAuthToken(
    {
      sub: user.id,
      sid: new Types.ObjectId().toString(),
      purpose: "password_reset",
    },
    "15m",
  );
};

export const resetPassword = async (
  resetToken: string,
  password: string,
): Promise<void> => {
  const payload = verifyAuthToken(resetToken);
  if (payload.purpose !== "password_reset")
    throw new HttpError(400, "Invalid reset token");
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  await UserModel.updateOne({ _id: payload.sub }, { $set: { passwordHash } });
  await SessionModel.updateMany(
    { userId: payload.sub, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
};

export const resolveGoogleUser = async (profile: {
  id: string;
  email: string;
  name: string;
}): Promise<{
  userId: string;
  email: string;
  profileCompleted: boolean;
  requiresEmailVerification: boolean;
}> => {
  const byGoogle = await UserModel.findOne({ googleId: profile.id }).select(
    "+googleId",
  );
  if (byGoogle) {
    if (byGoogle.role === "platform_admin")
      throw new HttpError(
        403,
        "Platform administrators must use the administrator sign-in page",
      );
    if (!byGoogle.emailVerified) {
      await ensureEmailVerificationOtp(byGoogle._id, byGoogle.email);
      return {
        userId: byGoogle.id,
        email: byGoogle.email,
        profileCompleted: byGoogle.profileCompleted,
        requiresEmailVerification: true,
      };
    }
    await UserModel.updateOne(
      { _id: byGoogle._id },
      { $set: { lastLoginAt: new Date() } },
    );
    return {
      userId: byGoogle.id,
      email: byGoogle.email,
      profileCompleted: byGoogle.profileCompleted,
      requiresEmailVerification: false,
    };
  }
  const byEmail = await UserModel.findOne({ email: profile.email });
  if (byEmail) {
    if (byEmail.role === "platform_admin")
      throw new HttpError(
        403,
        "Platform administrators must use the administrator sign-in page",
      );
    if (!byEmail.emailVerified)
      throw new HttpError(
        409,
        "Verify the existing email account before linking Google",
      );
    await UserModel.updateOne(
      { _id: byEmail._id },
      { $set: { googleId: profile.id, lastLoginAt: new Date() } },
    );
    return {
      userId: byEmail.id,
      email: byEmail.email,
      profileCompleted: byEmail.profileCompleted,
      requiresEmailVerification: false,
    };
  }
  const user = await UserModel.create({
    name: profile.name || "Organization owner",
    email: profile.email,
    googleId: profile.id,
    emailVerified: false,
    profileCompleted: false,
    role: "owner",
  });
  try {
    await issueChallenge(user._id, user.email, "email_verification");
  } catch (error) {
    await AuthChallengeModel.deleteMany({ userId: user._id });
    await UserModel.deleteOne({ _id: user._id });
    throw error;
  }
  return {
    userId: user.id,
    email: user.email,
    profileCompleted: false,
    requiresEmailVerification: true,
  };
};

export const completeGoogleProfile = async (
  userId: string,
  input: { organizationName: string; phone?: string; description?: string },
): Promise<void> => {
  const user = await UserModel.findById(userId);
  if (!user) throw new HttpError(404, "User not found");
  if (user.organizationId) return;
  const organization = new OrganizationModel({
    name: input.organizationName,
    contactEmail: user.email,
    ownerId: user._id,
    slug: `${input.organizationName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${user.id.slice(-6)}`,
  });
  if (input.description) organization.description = input.description;
  if (input.phone) organization.phone = input.phone;
  await organization.save();
  await UserModel.updateOne(
    { _id: user._id },
    {
      $set: {
        organizationId: organization._id,
        phone: input.phone,
        profileCompleted: true,
      },
    },
  );
};
