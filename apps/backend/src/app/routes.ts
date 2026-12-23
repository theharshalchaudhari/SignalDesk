import { Router, type Express } from "express";
import { authRoutes } from "../modules/auth/auth.routes.js";
import { usersRoutes } from "../modules/users/users.routes.js";
import { authenticate } from "../middleware/auth.js";
import { isDatabaseConnected } from "../infrastructure/database/mongodb.js";

export function registerRoutes(app: Express): void {
  const apiRouter = Router();

  app.use("/api/v1", apiRouter);

  apiRouter.use("/auth", authRoutes);
  apiRouter.use("/users", authenticate, usersRoutes);

  const teamsRouter = Router();
  apiRouter.use("/teams", teamsRouter);

  const projectsRouter = Router();
  apiRouter.use("/projects", projectsRouter);

  const servicesRouter = Router();
  apiRouter.use("/services", servicesRouter);

  const monitoringRouter = Router();
  apiRouter.use("/monitoring", monitoringRouter);

  const incidentsRouter = Router();
  apiRouter.use("/incidents", incidentsRouter);

  const issueReportsRouter = Router();
  apiRouter.use("/issue-reports", issueReportsRouter);

  const errorEventsRouter = Router();
  apiRouter.use("/error-events", errorEventsRouter);

  const notificationsRouter = Router();
  apiRouter.use("/notifications", notificationsRouter);

  app.get("/health/ready", (_req, res) => {
    const databaseConnected = isDatabaseConnected();
    res.status(databaseConnected ? 200 : 503).json({
      success: databaseConnected,
      service: "signaldesk-backend",
      status: databaseConnected ? "ready" : "not_ready",
      dependencies: {
        mongodb: databaseConnected ? "connected" : "disconnected",
      },
    });
  });
}
