import bcrypt from 'bcrypt'
import { Types } from 'mongoose'
import { OrganizationModel } from '../models/organization.model.js'
import { UserModel } from '../models/user.model.js'
import { AuthChallengeModel, type AuthChallengeType } from '../models/auth-challenge.model.js'
import { SessionModel } from '../models/session.model.js'
import { sendAccountVerifiedEmail, sendPasswordResetOtp, sendVerificationOtp } from './email.service.js'
import { createOtp, hashSecret } from '../utils/crypto.js'
import { signAuthToken, verifyAuthToken } from '../utils/auth-token.js'
import { HttpError } from '../utils/http-error.js'

const OTP_TTL_MS = 10 * 60 * 1000
const OTP_COOLDOWN_MS = 60 * 1000
const BCRYPT_ROUNDS = 12

const issueChallenge = async (userId: Types.ObjectId, email: string, type: AuthChallengeType): Promise<void> => {
  const latest = await AuthChallengeModel.findOne({ userId, type, consumedAt: null }).sort({ createdAt: -1 })
  if (latest && Date.now() - latest.lastSentAt.getTime() < OTP_COOLDOWN_MS) throw new HttpError(429, 'Please wait before requesting another code')
  await AuthChallengeModel.updateMany({ userId, type, consumedAt: null }, { $set: { consumedAt: new Date() } })
  const otp = createOtp()
  await AuthChallengeModel.create({ userId, email, type, tokenHash: hashSecret(otp), expiresAt: new Date(Date.now() + OTP_TTL_MS), lastSentAt: new Date(), maxAttempts: 5 })
  if (type === 'email_verification') await sendVerificationOtp(email, otp)
  else await sendPasswordResetOtp(email, otp)
}

export interface SignupInput { organizationName: string; email: string; phone?: string; password: string; description?: string; logoAssetId?: string }

export const signup = async (input: SignupInput): Promise<void> => {
  const email = input.email.toLowerCase()
  if (await UserModel.exists({ email })) throw new HttpError(409, 'An account with this email already exists')
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS)
  const user = new UserModel({ name: input.organizationName, email, passwordHash, role: 'owner', emailVerified: false, profileCompleted: true })
  if (input.phone) user.phone = input.phone
  await user.save()
  try {
    const organization = new OrganizationModel({ name: input.organizationName, slug: `${input.organizationName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${user.id.slice(-6)}`, contactEmail: email, ownerId: user._id })
    if (input.description) organization.description = input.description
    if (input.logoAssetId) organization.logoAssetId = new Types.ObjectId(input.logoAssetId)
    if (input.phone) organization.phone = input.phone
    await organization.save()
    await UserModel.updateOne({ _id: user._id }, { $set: { organizationId: organization?._id } })
    await issueChallenge(user._id, email, 'email_verification')
  } catch (error) {
    await UserModel.deleteOne({ _id: user._id })
    throw error
  }
}

export const verifyEmail = async (emailInput: string, otp: string): Promise<UserDocumentResult> => {
  const email = emailInput.toLowerCase()
  const user = await UserModel.findOne({ email })
  if (!user) throw new HttpError(400, 'Invalid verification request')
  const challenge = await AuthChallengeModel.findOne({ userId: user._id, type: 'email_verification', consumedAt: null, expiresAt: { $gt: new Date() }, attempts: { $lt: 5 } }).select('+tokenHash').sort({ createdAt: -1 })
  if (!challenge) throw new HttpError(400, 'Verification code is invalid or expired')
  if (hashSecret(otp) !== challenge.tokenHash) { await AuthChallengeModel.updateOne({ _id: challenge._id }, { $inc: { attempts: 1 } }); throw new HttpError(400, 'Verification code is invalid or expired') }
  await AuthChallengeModel.updateOne({ _id: challenge._id }, { $set: { consumedAt: new Date() } })
  await UserModel.updateOne({ _id: user._id }, { $set: { emailVerified: true } })
  await sendAccountVerifiedEmail(user.email, user.name)
  return { id: user.id, email: user.email }
}

export const resendVerification = async (emailInput: string): Promise<void> => {
  const user = await UserModel.findOne({ email: emailInput.toLowerCase() })
  if (user && !user.emailVerified) await issueChallenge(user._id, user.email, 'email_verification')
}

export const login = async (emailInput: string, password: string): Promise<UserDocumentResult> => {
  const user = await UserModel.findOne({ email: emailInput.toLowerCase() }).select('+passwordHash')
  if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(401, 'Invalid email or password')
  if (!user.emailVerified) throw new HttpError(403, 'Please verify your email before logging in')
  await UserModel.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } })
  return { id: user.id, email: user.email }
}

export interface UserDocumentResult { id: string; email: string }

export const createSession = async (userId: string): Promise<{ token: string; sessionId: string }> => {
  const sessionId = new Types.ObjectId()
  const token = signAuthToken({ sub: userId, sid: sessionId.toString(), purpose: 'access' })
  await SessionModel.create({ _id: sessionId, userId, tokenHash: hashSecret(token), expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) })
  return { token, sessionId: sessionId.toString() }
}

export const revokeSession = async (sessionId: string): Promise<void> => { await SessionModel.updateOne({ _id: sessionId }, { $set: { revokedAt: new Date() } }) }

export const requestPasswordReset = async (emailInput: string): Promise<void> => {
  const user = await UserModel.findOne({ email: emailInput.toLowerCase() })
  if (user) await issueChallenge(user._id, user.email, 'password_reset')
}

export const verifyPasswordReset = async (emailInput: string, otp: string): Promise<string> => {
  const user = await UserModel.findOne({ email: emailInput.toLowerCase() })
  if (!user) throw new HttpError(400, 'Invalid reset request')
  const challenge = await AuthChallengeModel.findOne({ userId: user._id, type: 'password_reset', consumedAt: null, expiresAt: { $gt: new Date() }, attempts: { $lt: 5 } }).select('+tokenHash').sort({ createdAt: -1 })
  if (!challenge || hashSecret(otp) !== challenge.tokenHash) { if (challenge) await AuthChallengeModel.updateOne({ _id: challenge._id }, { $inc: { attempts: 1 } }); throw new HttpError(400, 'Reset code is invalid or expired') }
  await AuthChallengeModel.updateOne({ _id: challenge._id }, { $set: { consumedAt: new Date() } })
  return signAuthToken({ sub: user.id, sid: new Types.ObjectId().toString(), purpose: 'password_reset' }, '15m')
}

export const resetPassword = async (resetToken: string, password: string): Promise<void> => {
  const payload = verifyAuthToken(resetToken)
  if (payload.purpose !== 'password_reset') throw new HttpError(400, 'Invalid reset token')
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
  await UserModel.updateOne({ _id: payload.sub }, { $set: { passwordHash } })
  await SessionModel.updateMany({ userId: payload.sub, revokedAt: null }, { $set: { revokedAt: new Date() } })
}

export const resolveGoogleUser = async (profile: { id: string; email: string; name: string }): Promise<{ userId: string; profileCompleted: boolean }> => {
  const byGoogle = await UserModel.findOne({ googleId: profile.id }).select('+googleId')
  if (byGoogle) { await UserModel.updateOne({ _id: byGoogle._id }, { $set: { lastLoginAt: new Date() } }); return { userId: byGoogle.id, profileCompleted: byGoogle.profileCompleted } }
  const byEmail = await UserModel.findOne({ email: profile.email })
  if (byEmail) {
    if (!byEmail.emailVerified) throw new HttpError(409, 'Verify the existing email account before linking Google')
    await UserModel.updateOne({ _id: byEmail._id }, { $set: { googleId: profile.id, lastLoginAt: new Date() } })
    return { userId: byEmail.id, profileCompleted: byEmail.profileCompleted }
  }
  const user = await UserModel.create({ name: profile.name || 'Organization owner', email: profile.email, googleId: profile.id, emailVerified: true, profileCompleted: false, role: 'owner' })
  return { userId: user.id, profileCompleted: false }
}

export const completeGoogleProfile = async (userId: string, input: { organizationName: string; phone?: string; description?: string }): Promise<void> => {
  const user = await UserModel.findById(userId)
  if (!user) throw new HttpError(404, 'User not found')
  if (user.organizationId) return
  const organization = new OrganizationModel({ name: input.organizationName, contactEmail: user.email, ownerId: user._id, slug: `${input.organizationName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${user.id.slice(-6)}` })
  if (input.description) organization.description = input.description
  if (input.phone) organization.phone = input.phone
  await organization.save()
  await UserModel.updateOne({ _id: user._id }, { $set: { organizationId: organization._id, phone: input.phone, profileCompleted: true } })
}
