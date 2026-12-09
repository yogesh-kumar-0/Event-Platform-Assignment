# Authentication architecture

The frontend and backend are separate applications: React lives under `client/`, while Express, Passport, services, and Mongoose live under `server/`.

## Email flow

1. `POST /api/auth/signup` validates the organization payload, creates an unverified owner and organization, stores only a SHA-256 hash of a six-digit OTP, and sends the verification email.
2. `POST /api/auth/verify-email` checks expiry, attempt count, and the hash. The challenge becomes single-use, the user is verified, and a JWT-backed session cookie is issued.
3. `POST /api/auth/login` uses bcrypt against the selected password hash and rejects unverified accounts.
4. Password reset uses a separate single-use challenge. Successful OTP verification issues a short-lived reset JWT in an HttpOnly cookie; setting a new password revokes all existing sessions.

## Session security

- Access JWTs are stored in the `event_access` HttpOnly cookie.
- Each JWT has a session id (`sid`); the corresponding `Session` document stores a hash of the token and can be revoked on logout.
- Production cookies use `Secure`; all cookies use `SameSite=Lax`.
- State-changing requests reject a mismatched `Origin`; OAuth uses a short-lived signed state cookie and constant-time comparison.
- Auth routes are rate-limited and no password, OTP, or token hash is returned by the API.

## Google flow

`/api/auth/google` creates a signed state value, stores it in an HttpOnly cookie, and begins Passport Google OAuth. The callback validates state and requires Google's verified-email claim. Existing Google identities are reused; an existing verified email account may be linked, while an unverified local account cannot be linked. New Google users are authenticated with `profileCompleted=false` and are redirected to profile completion before dashboard access.
