import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";

export interface AuthTokenPayload {
  sub: string;
  sid: string;
  purpose?: "access" | "password_reset";
}

export const signAuthToken = (
  payload: AuthTokenPayload,
  expiresIn: SignOptions["expiresIn"] = env.jwtExpiresIn as SignOptions["expiresIn"],
): string => {
  const options: SignOptions = { expiresIn: expiresIn ?? "1d" };
  return jwt.sign(payload, env.jwtSecret, options);
};

export const verifyAuthToken = (token: string): AuthTokenPayload => {
  const payload = jwt.verify(token, env.jwtSecret);
  if (
    typeof payload !== "object" ||
    payload === null ||
    typeof payload.sub !== "string" ||
    typeof payload.sid !== "string"
  ) {
    throw new Error("Invalid authentication token");
  }
  return payload as AuthTokenPayload;
};
