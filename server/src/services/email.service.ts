import nodemailer from "nodemailer";
import type { SendMailOptions, SentMessageInfo, Transporter } from "nodemailer";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";
import { EmailLogModel } from "../models/email-log.model.js";
import type { ObjectId } from "../types/models.js";
import {
  adminLoginOtpTemplate,
  accountVerifiedTemplate,
  passwordResetOtpTemplate,
  registrationConfirmationTemplate,
  registrationUpdateTemplate,
  signupOtpTemplate,
  type EmailContent,
  type RegistrationConfirmationTemplateInput,
  type RegistrationUpdateTemplateInput,
} from "./email-templates.js";

export type EmailType =
  | "verification_otp"
  | "password_reset_otp"
  | "admin_login_otp"
  | "account_verified"
  | "registration_confirmation"
  | "registration_update";
export interface EmailSendResult {
  ok: boolean;
  messageId?: string;
  error?: string;
}
export interface EmailContext {
  organizationId?: ObjectId;
  eventId?: ObjectId;
  registrationId?: ObjectId;
  userId?: ObjectId;
}

const createTransporter = (): Transporter =>
  env.emailTransport === "smtp"
    ? nodemailer.createTransport({
        host: env.smtpHost,
        port: env.smtpPort,
        secure: env.smtpPort === 465,
        auth: env.smtpUser
          ? { user: env.smtpUser, pass: env.smtpPassword }
          : undefined,
      })
    : nodemailer.createTransport({ jsonTransport: true });

const transporter = createTransporter();
const safeError = (error: unknown): string =>
  error instanceof Error
    ? error.message.slice(0, 500)
    : "Email delivery failed";

const isOtpEmail = (type: EmailType): boolean =>
  ["verification_otp", "password_reset_otp", "admin_login_otp"].includes(type);

export const usesSmtpLoginAsSender = (
  emailFrom: string,
  smtpUser: string,
): boolean => {
  const senderAddress = emailFrom.match(/<([^>]+)>/)?.[1] ?? emailFrom;
  return (
    smtpUser.length > 0 &&
    senderAddress.trim().toLowerCase() === smtpUser.trim().toLowerCase()
  );
};

const otpDeliveryErrorMessage = (error: unknown): string => {
  const details =
    error !== null && typeof error === "object" ? error : undefined;
  const code =
    details && "code" in details ? details.code : undefined;
  const responseCode =
    details && "responseCode" in details ? details.responseCode : undefined;
  if (
    code === "EAUTH" ||
    responseCode === 534 ||
    responseCode === 535
  )
    return "Brevo rejected the SMTP credentials. Use the Brevo SMTP login and SMTP key, not an API key.";
  if (
    ["ECONNECTION", "ECONNREFUSED", "EDNS", "ESOCKET", "ETIMEDOUT"].includes(
      String(code),
    )
  )
    return "Could not connect to Brevo SMTP. Confirm smtp-relay.brevo.com, port 587, and that outbound SMTP is allowed.";
  if (
    responseCode === 550 ||
    (error instanceof Error &&
      error.message === "The email provider rejected the recipient.")
  )
    return "Brevo rejected the sender or recipient. Confirm the sender address is verified and transactional email is enabled.";
  return "The verification email could not be delivered. Check Brevo SMTP settings and the server email log.";
};

const sendEmail = async (
  type: EmailType,
  to: string,
  content: EmailContent,
  context: EmailContext = {},
  nonBlocking = false,
): Promise<EmailSendResult> => {
  let deliveryAttempted = false;
  const log = new EmailLogModel({
    type,
    to,
    subject: content.subject,
    status: "queued",
    attempts: 1,
    ...context,
  });
  try {
    await log.save();
    if (
      env.smtpHost.toLowerCase() === "smtp-relay.brevo.com" &&
      usesSmtpLoginAsSender(env.emailFrom, env.smtpUser)
    )
      throw new HttpError(
        503,
        "EMAIL_FROM is set to the Brevo SMTP login. Set it to a sender address verified in Brevo.",
      );
    const mail: SendMailOptions = {
      from: env.emailFrom,
      to,
      subject: content.subject,
      text: content.text,
      html: content.html,
    };
    if (env.emailReplyTo) mail.replyTo = env.emailReplyTo;
    if (
      env.emailTransport === "json" &&
      ["verification_otp", "password_reset_otp", "admin_login_otp"].includes(
        type,
      )
    )
      throw new HttpError(
        503,
        "OTP emails are disabled in JSON preview mode. Configure Brevo SMTP to deliver verification codes.",
      );
    if (type === "registration_confirmation" && env.emailTransport === "json")
      throw new Error(
        "Registration confirmation was saved, but JSON preview transport does not deliver email. Configure SMTP to send confirmations.",
      );
    deliveryAttempted = true;
    const info: SentMessageInfo = await transporter.sendMail(mail);
    if (
      (Array.isArray(info.rejected) && info.rejected.length > 0) ||
      (Array.isArray(info.accepted) && info.accepted.length === 0)
    )
      throw new Error("The email provider rejected the recipient.");
    log.status = "sent";
    if (typeof info.messageId === "string")
      log.providerMessageId = info.messageId;
    log.sentAt = new Date();
    await log.save();
    return {
      ok: true,
      ...(typeof info.messageId === "string"
        ? { messageId: info.messageId }
        : {}),
    };
  } catch (error) {
    log.status = "failed";
    log.errorMessage = safeError(error);
    try {
      await log.save();
    } catch {
      /* Do not mask the original delivery error. */
    }
    if (nonBlocking) return { ok: false, error: log.errorMessage };
    if (error instanceof HttpError) throw error;
    if (isOtpEmail(type) && deliveryAttempted) {
      console.error("OTP email delivery failed", {
        type,
        reason: log.errorMessage,
      });
      throw new HttpError(502, otpDeliveryErrorMessage(error));
    }
    throw error;
  }
};

export const sendVerificationOtp = async (
  to: string,
  otp: string,
): Promise<void> => {
  await sendEmail("verification_otp", to, signupOtpTemplate(otp));
};
export const sendPasswordResetOtp = async (
  to: string,
  otp: string,
): Promise<void> => {
  await sendEmail("password_reset_otp", to, passwordResetOtpTemplate(otp));
};
export const sendAdminLoginOtp = async (
  to: string,
  otp: string,
): Promise<void> => {
  await sendEmail("admin_login_otp", to, adminLoginOtpTemplate(otp));
};
export const sendAccountVerifiedEmail = async (
  to: string,
  organizationName?: string,
  context: EmailContext = {},
): Promise<EmailSendResult> =>
  sendEmail(
    "account_verified",
    to,
    accountVerifiedTemplate(organizationName),
    context,
    true,
  );
export const sendParticipantRegistrationConfirmation = async (
  to: string,
  input: RegistrationConfirmationTemplateInput,
  context: EmailContext = {},
): Promise<EmailSendResult> =>
  sendEmail(
    "registration_confirmation",
    to,
    registrationConfirmationTemplate(input),
    context,
    true,
  );
export const sendRegistrationUpdate = async (
  to: string,
  input: RegistrationUpdateTemplateInput,
  context: EmailContext = {},
): Promise<EmailSendResult> =>
  sendEmail(
    "registration_update",
    to,
    registrationUpdateTemplate(input),
    context,
    true,
  );
export const verifyEmailTransport = async (): Promise<void> => {
  await transporter.verify();
};

export const renderEmailTemplates = {
  adminLoginOtpTemplate,
  signupOtpTemplate,
  passwordResetOtpTemplate,
  accountVerifiedTemplate,
  registrationConfirmationTemplate,
  registrationUpdateTemplate,
};
