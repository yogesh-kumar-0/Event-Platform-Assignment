import type { Profile } from "passport-google-oauth20";

declare global {
  namespace Express {
    interface User {
      profile: Profile;
      email: string;
      verified: boolean;
      googleId: string;
      name: string;
    }
    interface Request {
      auth?: { userId: string; sessionId: string };
      user?: User;
    }
  }
}

export {};
