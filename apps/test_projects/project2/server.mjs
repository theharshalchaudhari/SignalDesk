import { createServer } from "node:http";

const PORT = 4004;
const MAX_BODY_BYTES = 16_384;
const tasks = [
  { id: "task-1", title: "Verify project setup", status: "done" },
  { id: "task-2", title: "Review API metrics", status: "in_progress" },
];
let nextTaskId = tasks.length + 1;

function sendJson(response, status, body) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  response.end(JSON.stringify(body));
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;

  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const error = new Error("Request body is too large.");
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    const error = new Error("Request body must be valid JSON.");
    error.status = 400;
    throw error;
  }
}

const server = createServer(async (request, response) => {
  const method = request.method ?? "GET";
  const pathname = new URL(request.url ?? "/", "http://localhost").pathname;

  if (method === "GET" && pathname === "/health") {
    sendJson(response, 200, { service: "test-project2", status: "ok" });
    return;
  }

  if (method === "GET" && pathname === "/api/tasks") {
    sendJson(response, 200, { tasks });
    return;
  }

  const taskMatch = pathname.match(/^\/api\/tasks\/([^/]+)$/);
  if (method === "GET" && taskMatch) {
    const task = tasks.find((item) => item.id === taskMatch[1]);
    sendJson(
      response,
      task ? 200 : 404,
      task ? { task } : { error: "TASK_NOT_FOUND" },
    );
    return;
  }

  if (method === "POST" && pathname === "/api/tasks") {
    try {
      const body = await readJsonBody(request);
      if (
        typeof body !== "object" ||
        body === null ||
        typeof body.title !== "string" ||
        body.title.trim().length === 0
      ) {
        sendJson(response, 400, { error: "A non-empty title is required." });
        return;
      }

      const task = {
        id: `task-${nextTaskId++}`,
        title: body.title.trim(),
        status:
          typeof body.status === "string" && body.status.trim()
            ? body.status.trim()
            : "todo",
      };
      tasks.push(task);
      sendJson(response, 201, { task });
    } catch (error) {
      if (error instanceof Error && "status" in error) {
        sendJson(response, error.status, { error: error.message });
        return;
      }
      console.error("Failed to create demo task:", error);
      sendJson(response, 500, { error: "INTERNAL_SERVER_ERROR" });
    }
    return;
  }

  if (method === "GET" && pathname === "/api/metrics") {
    const countsByStatus = Object.groupBy(tasks, (task) => task.status);
    sendJson(response, 200, {
      totalTasks: tasks.length,
      countsByStatus: Object.fromEntries(
        Object.entries(countsByStatus).map(([status, items]) => [
          status,
          items.length,
        ]),
      ),
    });
    return;
  }

  sendJson(response, 404, { error: "ROUTE_NOT_FOUND" });
});

server.on("error", (error) => {
  console.error("Project 2 API server error:", error);
  process.exitCode = 1;
});

server.listen(PORT, "127.0.0.1", () => {
  console.info(`Project 2 demo API listening at http://127.0.0.1:${PORT}`);
});
