
import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import pino from "pino";
import { pinoHttp } from "pino-http";

import { env, corsOrigins } from "../config/env.js";
import { registerRoutes } from "./routes.js";

const logger = pino({
  level: env.NODE_ENV === "development" ? "debug" : "info",
});

export function buildApp(): Express {
  const app = express();

  // Basic security
  app.disable("x-powered-by");

  // Request logging
  app.use(pinoHttp({ logger }));

  // Security headers
  app.use(helmet());

  // CORS
  app.use(
    cors({
      origin: corsOrigins.length > 0 ? corsOrigins : false,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );

  // Request body parsing
  app.use(express.json({ limit: "1mb" }));
  app.use(
    express.urlencoded({
      extended: false,
      limit: "1mb",
    }),
  );

  // Global rate limiting
  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      limit: 100,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: {
        success: false,
        message: "Too many requests. Please try again later.",
      },
    }),
  );

  registerRoutes(app);

  // Health check
  app.get("/health", (_req, res) => {
    res.status(200).json({
      success: true,
      service: "signaldesk-backend",
      status: "healthy",
    });
  });

  return app;
}
