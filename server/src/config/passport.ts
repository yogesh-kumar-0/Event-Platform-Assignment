import passport from "passport";
import {
  Strategy as GoogleStrategy,
  type Profile,
} from "passport-google-oauth20";
import { env } from "./env.js";
import { HttpError } from "../utils/http-error.js";

export const configurePassport = (): void => {
  if (!env.googleClientId || !env.googleClientSecret) return;
  passport.use(
    new GoogleStrategy(
      {
        clientID: env.googleClientId,
        clientSecret: env.googleClientSecret,
        callbackURL: env.googleCallbackUrl,
        passReqToCallback: false,
      },
      async (_accessToken, _refreshToken, profile: Profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.toLowerCase();
          const verified = Boolean(
            (profile._json as { email_verified?: boolean }).email_verified,
          );
          if (!email || !verified)
            throw new HttpError(400, "Google did not provide a verified email");
          return done(null, {
            profile,
            email,
            verified,
            googleId: profile.id,
            name: profile.displayName,
          } as Express.User);
        } catch (error) {
          return done(error as Error);
        }
      },
    ),
  );
};

export { passport };
