import { Server } from "socket.io";
import { z } from "zod";
import { env, corsOrigins } from "../../config/env.js";
import { hashProjectApiKey } from "./project-key.js";
import { ProjectModel } from "./projects.model.js";
import { recordEndpointCheck } from "./endpoint-monitoring.service.js";

const endpointStatusSchema = z.object({
  endpointId: z.string().regex(/^[a-f\d]{24}$/i),
  status: z.enum(["healthy", "degraded", "down", "unknown"]),
  responseTimeMs: z.number().int().min(0).max(120_000).nullable().optional(),
  statusCode: z.number().int().min(100).max(599).nullable().optional(),
  errorMessage: z.string().max(500).nullable().optional(),
  checkedAt: z.string().datetime().optional(),
}).strict();

export function attachProjectSockets(server: import("node:http").Server): Server {
  const io = new Server(server, {
    cors: {
      origin: corsOrigins.length > 0 ? corsOrigins : false,
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
  });

  io.use(async (socket, next) => {
    try {
      const key = socket.handshake.auth.apiKey;
      if (typeof key !== "string" || !/^sd_live_[a-f\d]{64}$/i.test(key)) {
        next(new Error("INVALID_API_KEY"));
        return;
      }

      const project = await ProjectModel.findOne({
        apiKeyHash: hashProjectApiKey(key),
      }).select("_id").lean().exec();

      if (!project) {
        next(new Error("INVALID_API_KEY"));
        return;
      }

      socket.data.projectId = project._id.toString();
      next();
    } catch {
      next(new Error("AUTHENTICATION_UNAVAILABLE"));
    }
  });

  io.on("connection", (socket) => {
    const projectId = socket.data.projectId as string;
    socket.join(`project:${projectId}`);

    socket.on("endpoint:status", async (payload: unknown, acknowledge?: (result: { accepted: boolean; error?: string }) => void) => {
      const parsed = endpointStatusSchema.safeParse(payload);
      if (!parsed.success) {
        acknowledge?.({ accepted: false, error: "INVALID_STATUS_PAYLOAD" });
        return;
      }

      try {
        await recordEndpointCheck({
          projectId,
          endpointId: parsed.data.endpointId,
          status: parsed.data.status,
          responseTimeMs: parsed.data.responseTimeMs ?? null,
          statusCode: parsed.data.statusCode ?? null,
          errorMessage: parsed.data.errorMessage ?? null,
          checkedAt: parsed.data.checkedAt ? new Date(parsed.data.checkedAt) : new Date(),
        });
        io.to(`project:${projectId}`).emit("endpoint:updated", {
          endpointId: parsed.data.endpointId,
          status: parsed.data.status,
          statusCode: parsed.data.statusCode ?? null,
          checkedAt: parsed.data.checkedAt ?? new Date().toISOString(),
        });
        acknowledge?.({ accepted: true });
      } catch {
        acknowledge?.({ accepted: false, error: "STATUS_STORAGE_FAILED" });
      }
    });
  });

  return io;
}
