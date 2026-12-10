import {
  createHash,
  randomInt,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

export const createOtp = (): string => String(randomInt(100_000, 1_000_000));
export const createState = (): string => randomBytes(32).toString("hex");
export const hashSecret = (value: string): string =>
  createHash("sha256").update(value).digest("hex");
export const secretsMatch = (left: string, right: string): boolean => {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
};
