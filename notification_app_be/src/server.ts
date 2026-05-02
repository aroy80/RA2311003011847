/**
 * Composition root for the Notification backend.
 *
 * Order of imports matters: ./config/logger MUST be imported before any
 * module that calls Log() so the singleton is configured.
 */

import "./config/logger";
import express from "express";
import cors from "cors";
import { Log } from "logging-middleware";
import { env } from "./config/env";
import { InMemoryNotificationRepository } from "./repositories/notificationRepository";
import { NotificationService } from "./services/notificationService";
import { NotificationController } from "./controllers/notificationController";
import { notificationRoutes } from "./routes/notificationRoutes";
import { requestLogger } from "./middleware/requestLogger";
import { errorHandler } from "./middleware/errorHandler";

function buildApp() {
  const repo = new InMemoryNotificationRepository();
  const service = new NotificationService(repo);
  const controller = new NotificationController(service);

  const app = express();
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: "1mb" }));
  app.use(requestLogger);

  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/api/v1", notificationRoutes(controller));

  app.use(errorHandler);
  return app;
}

const app = buildApp();
app.listen(env.port, () => {
  // eslint-disable-next-line no-console
  console.log(`notification-app-be listening on :${env.port}`);
  void Log("backend", "info", "config", `server started on :${env.port}`);
});
