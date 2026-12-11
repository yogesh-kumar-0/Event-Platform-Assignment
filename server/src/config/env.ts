import { config } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const serverDirectory = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../..",
);
config({ path: resolve(serverDirectory, ".env") });

export const normalizeOrigin = (value: string): string => new URL(value).origin;

const booleanValue = z.preprocess(
  (value) =>
    value === undefined
      ? undefined
      : value === "true"
        ? true
        : value === "false"
          ? false
          : value,
  z.boolean().default(false),
);
const rawSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65_535).default(4000),
  MONGODB_URI: z
    .string()
    .trim()
    .min(1)
    .default("mongodb://127.0.0.1:27017/event-platform"),
  JWT_SECRET: z
    .string()
    .trim()
    .min(16)
    .default("development-only-change-this-secret"),
  JWT_EXPIRES_IN: z.string().trim().min(1).default("1d"),
  PLATFORM_ADMIN_EMAIL: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().email().optional(),
  ),
  PLATFORM_ADMIN_PASSWORD: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(1).max(128).optional(),
  ),
  SERVER_URL: z.string().url().default("http://localhost:4000"),
  CLIENT_URL: z
    .string()
    .url()
    .transform(normalizeOrigin)
    .default("http://localhost:5173"),
  GOOGLE_CLIENT_ID: z.string().trim().optional(),
  GOOGLE_CLIENT_SECRET: z.string().trim().optional(),
  GOOGLE_CALLBACK_URL: z.string().url().optional(),
  SMTP_HOST: z.string().trim().optional(),
  SMTP_PORT: z.coerce.number().int().min(1).max(65_535).default(587),
  SMTP_USER: z.string().trim().optional(),
  SMTP_PASSWORD: z.string().optional(),
  EMAIL_TRANSPORT: z.enum(["json", "smtp"]).default("json"),
  EMAIL_FROM: z
    .string()
    .trim()
    .min(3)
    .default("Event Platform <no-reply@example.com>"),
  EMAIL_REPLY_TO: z.string().trim().optional(),
  STORAGE_PROVIDER: z.enum(["local", "cloudinary"]).default("local"),
  UPLOAD_MAX_BYTES: z.coerce
    .number()
    .int()
    .min(1_024)
    .max(50_000_000)
    .default(5_000_000),
  CLOUDINARY_CLOUD_NAME: z.string().trim().optional(),
  CLOUDINARY_API_KEY: z.string().trim().optional(),
  CLOUDINARY_API_SECRET: z.string().trim().optional(),
  CLOUDINARY_URL: z.string().trim().optional(),
  COOKIE_DOMAIN: z.string().trim().optional(),
  COOKIE_SECURE: booleanValue,
  COOKIE_SAME_SITE: z.enum(["lax", "strict", "none"]).default("lax"),
  TRUST_PROXY: booleanValue,
});

const parsed = rawSchema.safeParse(process.env);
if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid environment configuration: ${details}`);
}
const values = parsed.data;
const production = values.NODE_ENV === "production";
if (values.PLATFORM_ADMIN_PASSWORD && !values.PLATFORM_ADMIN_EMAIL)
  throw new Error(
    "PLATFORM_ADMIN_EMAIL is required when PLATFORM_ADMIN_PASSWORD is configured",
  );
if (production && !values.PLATFORM_ADMIN_EMAIL)
  throw new Error("PLATFORM_ADMIN_EMAIL is required in production");
if (production && values.JWT_SECRET.length < 32)
  throw new Error(
    "JWT_SECRET must contain at least 32 characters in production",
  );
if (production && values.EMAIL_TRANSPORT !== "smtp")
  throw new Error("EMAIL_TRANSPORT=smtp is required in production");
if (production && values.STORAGE_PROVIDER !== "cloudinary")
  throw new Error("STORAGE_PROVIDER=cloudinary is required in production");
if (values.GOOGLE_CLIENT_ID && !values.GOOGLE_CLIENT_SECRET)
  throw new Error(
    "GOOGLE_CLIENT_SECRET is required when Google OAuth is configured",
  );
if (values.GOOGLE_CLIENT_SECRET && !values.GOOGLE_CLIENT_ID)
  throw new Error(
    "GOOGLE_CLIENT_ID is required when Google OAuth is configured",
  );
if (
  values.EMAIL_TRANSPORT === "smtp" &&
  (!values.SMTP_HOST || !values.SMTP_USER || !values.SMTP_PASSWORD)
)
  throw new Error(
    "SMTP_HOST, SMTP_USER and SMTP_PASSWORD are required when EMAIL_TRANSPORT=smtp",
  );
if (
  values.STORAGE_PROVIDER === "cloudinary" &&
  !values.CLOUDINARY_URL &&
  (!values.CLOUDINARY_CLOUD_NAME ||
    !values.CLOUDINARY_API_KEY ||
    !values.CLOUDINARY_API_SECRET)
)
  throw new Error(
    "Cloudinary credentials are required when STORAGE_PROVIDER=cloudinary",
  );
if (values.COOKIE_SAME_SITE === "none" && !values.COOKIE_SECURE)
  throw new Error("COOKIE_SECURE=true is required when COOKIE_SAME_SITE=none");

export const env = {
  nodeEnv: values.NODE_ENV,
  isProduction: production,
  port: values.PORT,
  mongoUri: values.MONGODB_URI,
  jwtSecret: values.JWT_SECRET,
  jwtExpiresIn: values.JWT_EXPIRES_IN,
  platformAdminEmail: values.PLATFORM_ADMIN_EMAIL?.toLowerCase() ?? "",
  platformAdminPassword: values.PLATFORM_ADMIN_PASSWORD ?? "",
  serverUrl: values.SERVER_URL,
  clientUrl: values.CLIENT_URL,
  googleClientId: values.GOOGLE_CLIENT_ID ?? "",
  googleClientSecret: values.GOOGLE_CLIENT_SECRET ?? "",
  googleCallbackUrl:
    values.GOOGLE_CALLBACK_URL ??
    `${values.SERVER_URL}/api/auth/google/callback`,
  smtpHost: values.SMTP_HOST ?? "",
  smtpPort: values.SMTP_PORT,
  smtpUser: values.SMTP_USER ?? "",
  smtpPassword: values.SMTP_PASSWORD ?? "",
  emailTransport: values.EMAIL_TRANSPORT,
  emailFrom: values.EMAIL_FROM,
  emailReplyTo: values.EMAIL_REPLY_TO ?? "",
  storageProvider: values.STORAGE_PROVIDER,
  uploadMaxBytes: values.UPLOAD_MAX_BYTES,
  cloudinaryCloudName: values.CLOUDINARY_CLOUD_NAME ?? "",
  cloudinaryApiKey: values.CLOUDINARY_API_KEY ?? "",
  cloudinaryApiSecret: values.CLOUDINARY_API_SECRET ?? "",
  cloudinaryUrl: values.CLOUDINARY_URL ?? "",
  cookieDomain: values.COOKIE_DOMAIN,
  cookieSecure: production || values.COOKIE_SECURE,
  cookieSameSite: values.COOKIE_SAME_SITE,
  trustProxy: values.TRUST_PROXY,
} as const;
