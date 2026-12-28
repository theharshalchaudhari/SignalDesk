
import { createServer } from "node:http";

import { buildApp } from "./app/build-app.js";
import { env } from "./config/env.js";
import { attachProjectSockets } from "./modules/projects/project-socket.gateway.js";
import { startEndpointMonitoring, stopEndpointMonitoring } from "./modules/projects/endpoint-monitoring.worker.js";
import {
  connectDatabase,
  disconnectDatabase,
} from "./infrastructure/database/mongodb.js";

const app = buildApp();
const server = createServer(app);
const io = attachProjectSockets(server);

let shuttingDown = false;
let databaseRetryTimer: NodeJS.Timeout | null = null;
const DATABASE_RETRY_INTERVAL_MS = 15_000;

async function startServer(): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(env.PORT, env.HOST, () => {
      server.off("error", reject);
      resolve();
    });
  });
  console.info(
    `SignalDesk API running at http://${env.HOST}:${env.PORT}`,
  );
  void connectDatabaseWithRetry();
}

async function connectDatabaseWithRetry(): Promise<void> {
  while (!shuttingDown) {
    try {
      await connectDatabase();
      if (shuttingDown) {
        await disconnectDatabase();
        return;
      }
      console.info("SignalDesk MongoDB connection established.");
      startEndpointMonitoring();
      return;
    } catch (error) {
      if (shuttingDown) return;
      console.error(
        `MongoDB is unavailable; database-backed routes will return 503. Retrying in ${DATABASE_RETRY_INTERVAL_MS / 1000}s.`,
        error,
      );
      await new Promise<void>((resolve) => {
        databaseRetryTimer = setTimeout(() => {
          databaseRetryTimer = null;
          resolve();
        }, DATABASE_RETRY_INTERVAL_MS);
      });
    }
  }
}

server.on("error", (error: NodeJS.ErrnoException) => {
  console.error("SignalDesk API server error:", error);
  process.exitCode = 1;
});

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  if (databaseRetryTimer) {
    clearTimeout(databaseRetryTimer);
    databaseRetryTimer = null;
  }

  console.info(`${signal} received. Shutting down SignalDesk API...`);
  stopEndpointMonitoring();
  io.disconnectSockets(true);

  try {
    if (server.listening) {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    await disconnectDatabase();
    console.info("SignalDesk API and MongoDB connection stopped.");
  } catch (error) {
    console.error("Error during SignalDesk shutdown:", error);
    process.exitCode = 1;
  }
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

void startServer().catch(async (error: unknown) => {
  console.error("Failed to start SignalDesk API:", error);
  await disconnectDatabase().catch((disconnectError: unknown) => {
    console.error("Failed to close MongoDB after startup error:", disconnectError);
  });
  process.exitCode = 1;
});
