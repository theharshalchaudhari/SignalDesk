
import { createServer } from "node:http";

import { buildApp } from "./app/build-app.js";
import { env } from "./config/env.js";

const app = buildApp();
const server = createServer(app);

server.listen(env.PORT, env.HOST, () => {
  console.info(
    `SignalDesk API running at http://${env.HOST}:${env.PORT}`,
  );
});

server.on("error", (error: NodeJS.ErrnoException) => {
  console.error("Failed to start SignalDesk API:", error);
  process.exitCode = 1;
});

const shutdown = (signal: string): void => {
  console.info(`${signal} received. Shutting down server...`);

  server.close((error) => {
    if (error) {
      console.error("Error during server shutdown:", error);
      process.exitCode = 1;
      return;
    }

    console.info("SignalDesk API stopped.");
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
