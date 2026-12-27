import { Router, type Express, type RequestHandler } from "express";
import { authRoutes } from "../modules/auth/auth.routes.js";
import { usersRoutes } from "../modules/users/users.routes.js";
import { projectsRoutes } from "../modules/projects/projects.routes.js";
import { authenticate } from "../middleware/auth.js";
import { isDatabaseConnected } from "../infrastructure/database/mongodb.js";

const requireDatabase: RequestHandler = (_req, res, next) => {
  if (!isDatabaseConnected()) {
    res.status(503).json({
      success: false,
      error: "DATABASE_UNAVAILABLE",
      message: "Database-backed features are temporarily unavailable.",
    });
    return;
  }
  next();
};

export function registerRoutes(app: Express): void {
  const apiRouter = Router();
  app.use("/api/v1", apiRouter);

  apiRouter.use("/auth", requireDatabase, authRoutes);
  apiRouter.use("/users", authenticate, requireDatabase, usersRoutes);
  apiRouter.use("/projects", requireDatabase, projectsRoutes);

  apiRouter.use("/teams", Router());
  apiRouter.use("/services", Router());
  apiRouter.use("/monitoring", Router());
  apiRouter.use("/incidents", Router());
  apiRouter.use("/issue-reports", Router());
  apiRouter.use("/error-events", Router());
  apiRouter.use("/notifications", Router());

  app.get("/health/ready", (_req, res) => {
    const databaseConnected = isDatabaseConnected();
    res.status(databaseConnected ? 200 : 503).json({
      success: databaseConnected,
      service: "signaldesk-backend",
      status: databaseConnected ? "ready" : "not_ready",
      dependencies: { mongodb: databaseConnected ? "connected" : "disconnected" },
    });
  });
}
