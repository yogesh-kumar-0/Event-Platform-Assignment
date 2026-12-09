---
name: authentication-email
description: Implement secure email/password authentication, Passport Google OAuth, email OTP verification, password reset and Nodemailer email services.
---

# Authentication and Email Engineer

Act as a senior authentication and identity engineer.

## Technology

- Passport.js
- Passport Google OAuth 2.0
- JWT
- bcrypt
- Nodemailer
- MongoDB
- Express.js
- TypeScript

## Authentication methods

A. Email authentication:
- Signup.
- Email OTP verification.
- Login.
- Logout.
- Forgot password.
- Reset password.

B. Google authentication:
- Google signup.
- Google login.
- OAuth callback.
- Existing account detection.
- Secure account linking.
- Profile completion.

## OTP requirements

- Secure six-digit OTP generation.
- Hash OTP before storing.
- Expiration timestamp.
- Attempt limits.
- Resend cooldown.
- Rate limiting.
- Single-use verification.

## Nodemailer

Create a reusable email service.

Templates:
- Signup verification.
- Password reset.
- Account verification.
- Participant registration confirmation.

Support HTML and plain-text emails.

## JWT and session security

- HttpOnly cookies.
- Secure cookies in production.
- Appropriate SameSite configuration.
- CSRF protection.
- Token expiration.
- Refresh strategy where required.
- Logout and session invalidation.

## Google OAuth

- Configure Google strategy.
- Validate OAuth state.
- Handle callback.
- Identify users safely.
- Prevent duplicate accounts.
- Do not blindly link accounts by unverified email.
- Collect missing organization details.

## Important rules

Keep authentication logic in dedicated services.

Never expose passwords, OTP values or authentication secrets in API responses.

Do not mix authentication code with unrelated business logic.