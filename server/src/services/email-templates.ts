export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

export interface RegistrationConfirmationTemplateInput {
  participantName: string;
  eventTitle: string;
  registrationId: string;
  ticketCategoryName?: string;
  startsAt?: Date;
  eventUrl?: string;
}

export interface RegistrationUpdateTemplateInput {
  participantName: string;
  eventTitle: string;
  updateTitle: string;
  updateMessage: string;
  eventUrl?: string;
}

const escapeHtml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const formatDate = (date?: Date): string =>
  date
    ? new Intl.DateTimeFormat("en", {
        dateStyle: "full",
        timeStyle: "short",
        timeZone: "UTC",
      }).format(date)
    : "";

const baseLayout = (
  title: string,
  preheader: string,
  content: string,
): string => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f5f7fb;color:#172033;font-family:Arial,Helvetica,sans-serif;line-height:1.6">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f7fb;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #e5eaf2;border-radius:12px;overflow:hidden">
<tr><td style="padding:24px 32px;border-bottom:1px solid #e5eaf2"><strong style="color:#2f6fed;font-size:18px">Event Platform</strong></td></tr>
<tr><td style="padding:32px"><h1 style="margin:0 0 16px;font-size:24px;line-height:1.25;color:#172033">${escapeHtml(title)}</h1>${content}</td></tr>
<tr><td style="padding:20px 32px;background:#f8fafc;color:#64748b;font-size:12px">This is an automated message from Event Platform. Please do not share security codes.</td></tr>
</table></td></tr></table></body></html>`;

const otpTemplate = (
  title: string,
  subject: string,
  intro: string,
  otp: string,
): EmailContent => ({
  subject,
  text: `${intro}\n\nYour six-digit code is: ${otp}\n\nThis code expires in 10 minutes. If you did not request this, you can safely ignore this email.`,
  html: baseLayout(
    title,
    intro,
    `<p style="margin:0 0 20px">${escapeHtml(intro)}</p><div style="display:inline-block;padding:14px 22px;border:1px solid #cbd8f8;border-radius:8px;background:#f3f6ff;color:#172033;font-size:28px;font-weight:700;letter-spacing:8px">${escapeHtml(otp)}</div><p style="margin:20px 0 0;color:#64748b">This code expires in <strong>10 minutes</strong>. If you did not request this, you can safely ignore this email.</p>`,
  ),
});

export const signupOtpTemplate = (otp: string): EmailContent =>
  otpTemplate(
    "Verify your account",
    "Verify your Event Platform account",
    "Use the code below to verify your organization account.",
    otp,
  );
export const passwordResetOtpTemplate = (otp: string): EmailContent =>
  otpTemplate(
    "Reset your password",
    "Reset your Event Platform password",
    "Use the code below to continue resetting your password.",
    otp,
  );
export const adminLoginOtpTemplate = (otp: string): EmailContent =>
  otpTemplate(
    "Administrator sign-in",
    "Your platform administrator sign-in code",
    "Use this code to complete your platform administrator sign-in.",
    otp,
  );

export const accountVerifiedTemplate = (
  organizationName?: string,
): EmailContent => {
  const name = organizationName ? ` for ${organizationName}` : "";
  return {
    subject: "Your Event Platform account is verified",
    text: `Your Event Platform account${name} is now verified. You can sign in and start managing your events.`,
    html: baseLayout(
      "Account verified",
      "Your Event Platform account is ready.",
      `<p style="margin:0 0 20px">Your Event Platform account${organizationName ? ` for <strong>${escapeHtml(organizationName)}</strong>` : ""} is now verified.</p><p style="margin:0">You can sign in and start managing your events.</p>`,
    ),
  };
};

export const registrationConfirmationTemplate = (
  input: RegistrationConfirmationTemplateInput,
): EmailContent => {
  const date = formatDate(input.startsAt);
  const eventLink = input.eventUrl ? `\nView event: ${input.eventUrl}` : "";
  return {
    subject: `Registration confirmed: ${input.eventTitle}`,
    text: `Hi ${input.participantName},\n\nYour registration for ${input.eventTitle} is confirmed.\nRegistration ID: ${input.registrationId}${input.ticketCategoryName ? `\nTicket: ${input.ticketCategoryName}` : ""}${date ? `\nEvent starts: ${date}` : ""}${eventLink}\n\nWe look forward to seeing you.`,
    html: baseLayout(
      "Registration confirmed",
      `Your registration for ${input.eventTitle} is confirmed.`,
      `<p style="margin:0 0 20px">Hi ${escapeHtml(input.participantName)}, your registration is confirmed.</p><table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border:1px solid #e5eaf2;border-radius:8px;padding:14px"><tr><td><strong>Event</strong><br>${escapeHtml(input.eventTitle)}</td></tr>${input.ticketCategoryName ? `<tr><td style="padding-top:10px"><strong>Ticket</strong><br>${escapeHtml(input.ticketCategoryName)}</td></tr>` : ""}<tr><td style="padding-top:10px"><strong>Registration ID</strong><br>${escapeHtml(input.registrationId)}</td></tr>${date ? `<tr><td style="padding-top:10px"><strong>Starts</strong><br>${escapeHtml(date)}</td></tr>` : ""}</table>${input.eventUrl ? `<p style="margin:20px 0 0"><a href="${escapeHtml(input.eventUrl)}" style="color:#2f6fed;font-weight:700">View event details</a></p>` : ""}`,
    ),
  };
};

export const registrationUpdateTemplate = (
  input: RegistrationUpdateTemplateInput,
): EmailContent => ({
  subject: `${input.updateTitle}: ${input.eventTitle}`,
  text: `Hi ${input.participantName},\n\n${input.updateTitle}\n\n${input.updateMessage}\n\nEvent: ${input.eventTitle}${input.eventUrl ? `\nView event: ${input.eventUrl}` : ""}`,
  html: baseLayout(
    input.updateTitle,
    `An update is available for ${input.eventTitle}.`,
    `<p style="margin:0 0 12px">Hi ${escapeHtml(input.participantName)},</p><p style="margin:0 0 20px">${escapeHtml(input.updateMessage)}</p><p style="margin:0"><strong>Event:</strong> ${escapeHtml(input.eventTitle)}</p>${input.eventUrl ? `<p style="margin:20px 0 0"><a href="${escapeHtml(input.eventUrl)}" style="color:#2f6fed;font-weight:700">View event details</a></p>` : ""}`,
  ),
});
