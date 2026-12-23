
import { createServer } from "node:http";

import { buildApp } from "./app/build-app.js";
import { env } from "./config/env.js";
import {
  connectDatabase,
  disconnectDatabase,
} from "./infrastructure/database/mongodb.js";

const app = buildApp();
const server = createServer(app);

let shuttingDown = false;

async function startServer(): Promise<void> {
  await connectDatabase();
  console.info("SignalDesk MongoDB connection established.");

  server.listen(env.PORT, env.HOST, () => {
    console.info(
      `SignalDesk API running at http://${env.HOST}:${env.PORT}`,
    );
  });
}

server.on("error", (error: NodeJS.ErrnoException) => {
  console.error("SignalDesk API server error:", error);
  process.exitCode = 1;
});

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;

  console.info(`${signal} received. Shutting down SignalDesk API...`);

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
