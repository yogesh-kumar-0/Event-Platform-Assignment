import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

const transporter = env.smtpHost
  ? nodemailer.createTransport({ host: env.smtpHost, port: env.smtpPort, secure: env.smtpPort === 465, auth: env.smtpUser ? { user: env.smtpUser, pass: env.smtpPassword } : undefined })
  : nodemailer.createTransport({ jsonTransport: true })

const layout = (title: string, body: string): string => `<main style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;color:#172033"><h1>${title}</h1><p>${body}</p></main>`

export const sendVerificationOtp = async (to: string, otp: string): Promise<void> => {
  await transporter.sendMail({ from: env.emailFrom, to, subject: 'Verify your Event Platform account', text: `Your verification code is ${otp}. It expires in 10 minutes.`, html: layout('Verify your account', `Your verification code is <strong>${otp}</strong>. It expires in 10 minutes.`) })
}

export const sendPasswordResetOtp = async (to: string, otp: string): Promise<void> => {
  await transporter.sendMail({ from: env.emailFrom, to, subject: 'Reset your Event Platform password', text: `Your password reset code is ${otp}. It expires in 10 minutes.`, html: layout('Reset your password', `Your reset code is <strong>${otp}</strong>. It expires in 10 minutes.`) })
}
