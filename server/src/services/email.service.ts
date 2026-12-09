import nodemailer from 'nodemailer'
import type { SendMailOptions, SentMessageInfo, Transporter } from 'nodemailer'
import { env } from '../config/env.js'
import { EmailLogModel } from '../models/email-log.model.js'
import type { ObjectId } from '../types/models.js'
import { accountVerifiedTemplate, passwordResetOtpTemplate, registrationConfirmationTemplate, registrationUpdateTemplate, signupOtpTemplate, type EmailContent, type RegistrationConfirmationTemplateInput, type RegistrationUpdateTemplateInput } from './email-templates.js'

export type EmailType = 'verification_otp' | 'password_reset_otp' | 'account_verified' | 'registration_confirmation' | 'registration_update'
export interface EmailSendResult { ok: boolean; messageId?: string; error?: string }
export interface EmailContext { organizationId?: ObjectId; eventId?: ObjectId; registrationId?: ObjectId; userId?: ObjectId }

const createTransporter = (): Transporter => env.emailTransport === 'smtp'
  ? nodemailer.createTransport({ host: env.smtpHost, port: env.smtpPort, secure: env.smtpPort === 465, auth: env.smtpUser ? { user: env.smtpUser, pass: env.smtpPassword } : undefined })
  : nodemailer.createTransport({ jsonTransport: true })

const transporter = createTransporter()
const safeError = (error: unknown): string => error instanceof Error ? error.message.slice(0, 500) : 'Email delivery failed'

const sendEmail = async (type: EmailType, to: string, content: EmailContent, context: EmailContext = {}, nonBlocking = false): Promise<EmailSendResult> => {
  const log = new EmailLogModel({ type, to, subject: content.subject, status: 'queued', attempts: 1, ...context })
  try {
    await log.save()
    const mail: SendMailOptions = { from: env.emailFrom, to, subject: content.subject, text: content.text, html: content.html }
    if (env.emailReplyTo) mail.replyTo = env.emailReplyTo
    const info: SentMessageInfo = await transporter.sendMail(mail)
    log.status = 'sent'
    if (typeof info.messageId === 'string') log.providerMessageId = info.messageId
    log.sentAt = new Date()
    await log.save()
    return { ok: true, ...(typeof info.messageId === 'string' ? { messageId: info.messageId } : {}) }
  } catch (error) {
    log.status = 'failed'
    log.errorMessage = safeError(error)
    try { await log.save() } catch { /* Do not mask the original delivery error. */ }
    if (nonBlocking) return { ok: false, error: log.errorMessage }
    throw error
  }
}

export const sendVerificationOtp = async (to: string, otp: string): Promise<void> => { await sendEmail('verification_otp', to, signupOtpTemplate(otp)) }
export const sendPasswordResetOtp = async (to: string, otp: string): Promise<void> => { await sendEmail('password_reset_otp', to, passwordResetOtpTemplate(otp)) }
export const sendAccountVerifiedEmail = async (to: string, organizationName?: string, context: EmailContext = {}): Promise<EmailSendResult> => sendEmail('account_verified', to, accountVerifiedTemplate(organizationName), context, true)
export const sendParticipantRegistrationConfirmation = async (to: string, input: RegistrationConfirmationTemplateInput, context: EmailContext = {}): Promise<EmailSendResult> => sendEmail('registration_confirmation', to, registrationConfirmationTemplate(input), context, true)
export const sendRegistrationUpdate = async (to: string, input: RegistrationUpdateTemplateInput, context: EmailContext = {}): Promise<EmailSendResult> => sendEmail('registration_update', to, registrationUpdateTemplate(input), context, true)
export const verifyEmailTransport = async (): Promise<void> => { await transporter.verify() }

export const renderEmailTemplates = { signupOtpTemplate, passwordResetOtpTemplate, accountVerifiedTemplate, registrationConfirmationTemplate, registrationUpdateTemplate }
