import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { configurePassport } from "./config/passport.js";
import { passport } from "./config/passport.js";
import authRoutes from "./routes/auth.routes.js";
import eventRoutes from "./routes/event.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";
import assetRoutes from "./routes/asset.routes.js";
import publicRoutes from "./routes/public.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import participantRoutes from "./routes/participant.routes.js";

configurePassport();
export const app = express();
app.set("trust proxy", env.trustProxy);
app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(passport.initialize());
app.get("/api/health", (_req, res) =>
  res.json({ success: true, service: "event-platform-api" }),
);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/participants", participantRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/assets", assetRoutes);
app.use("/api/public", publicRoutes);
app.use(errorHandler);
