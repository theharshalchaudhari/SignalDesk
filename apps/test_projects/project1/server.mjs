import { createServer } from "node:http";

const PORT = 4003;
const MAX_BODY_BYTES = 16_384;
const projects = [
  {
    id: "project-1",
    name: "Website availability",
    description: "Monitor the public website.",
  },
  {
    id: "project-2",
    name: "API latency",
    description: "Track API response times.",
  },
];
let nextProjectId = projects.length + 1;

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
    sendJson(response, 200, { service: "test-project1", status: "ok" });
    return;
  }

  if (method === "GET" && pathname === "/api/projects") {
    sendJson(response, 200, { projects });
    return;
  }

  const projectMatch = pathname.match(/^\/api\/projects\/([^/]+)$/);
  if (method === "GET" && projectMatch) {
    const project = projects.find((item) => item.id === projectMatch[1]);
    sendJson(
      response,
      project ? 200 : 404,
      project ? { project } : { error: "PROJECT_NOT_FOUND" },
    );
    return;
  }

  if (method === "POST" && pathname === "/api/projects") {
    try {
      const body = await readJsonBody(request);
      if (
        typeof body !== "object" ||
        body === null ||
        typeof body.name !== "string" ||
        body.name.trim().length === 0
      ) {
        sendJson(response, 400, { error: "A non-empty name is required." });
        return;
      }

      const project = {
        id: `project-${nextProjectId++}`,
        name: body.name.trim(),
        description:
          typeof body.description === "string" ? body.description.trim() : "",
      };
      projects.push(project);
      sendJson(response, 201, { project });
    } catch (error) {
      if (error instanceof Error && "status" in error) {
        sendJson(response, error.status, { error: error.message });
        return;
      }
      console.error("Failed to create demo project:", error);
      sendJson(response, 500, { error: "INTERNAL_SERVER_ERROR" });
    }
    return;
  }

  sendJson(response, 404, { error: "ROUTE_NOT_FOUND" });
});

server.on("error", (error) => {
  console.error("Project 1 API server error:", error);
  process.exitCode = 1;
});

server.listen(PORT, "127.0.0.1", () => {
  console.info(`Project 1 demo API listening at http://127.0.0.1:${PORT}`);
});
