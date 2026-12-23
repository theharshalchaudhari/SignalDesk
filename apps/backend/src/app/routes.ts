
import { Router, type Express } from "express";
import { authRoutes } from "../modules/auth/auth.routes.js";

export function registerRoutes(app: Express): void {
  const apiRouter = Router();

  // API version
  app.use("/api/v1", apiRouter);

  // Authentication
  apiRouter.use("/auth", authRoutes);

  // Users
  const usersRouter = Router();
  apiRouter.use("/users", usersRouter);

  // Teams
  const teamsRouter = Router();
  apiRouter.use("/teams", teamsRouter);

  // Projects
  const projectsRouter = Router();
  apiRouter.use("/projects", projectsRouter);

  // Monitored services
  const servicesRouter = Router();
  apiRouter.use("/services", servicesRouter);

  // Monitoring
  const monitoringRouter = Router();
  apiRouter.use("/monitoring", monitoringRouter);

  // Incidents
  const incidentsRouter = Router();
  apiRouter.use("/incidents", incidentsRouter);

  // User-reported issues
  const issueReportsRouter = Router();
  apiRouter.use("/issue-reports", issueReportsRouter);

  // Error events
  const errorEventsRouter = Router();
  apiRouter.use("/error-events", errorEventsRouter);

  // Notifications
  const notificationsRouter = Router();
  apiRouter.use("/notifications", notificationsRouter);
}
