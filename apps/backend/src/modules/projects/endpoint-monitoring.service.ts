import { Types } from "mongoose";
import { EndpointIncidentModel } from "./endpoint-incident.model.js";
import { ProjectModel } from "./projects.model.js";

export interface EndpointCheckResult {
  projectId: string;
  endpointId: string;
  status: "healthy" | "degraded" | "down" | "unknown";
  responseTimeMs: number | null;
  statusCode: number | null;
  errorMessage: string | null;
  checkedAt: Date;
}

export async function recordEndpointCheck(
  result: EndpointCheckResult,
): Promise<void> {
  const project = await ProjectModel.findOne({
    _id: result.projectId,
    "endpoints._id": result.endpointId,
  }).select("name endpoints").exec();

  if (!project) return;

  const endpoint = project.endpoints.find(
    (item) => item._id.toString() === result.endpointId,
  );
  if (!endpoint) return;

  const isUp = result.status === "healthy";
  const statusLabel = isUp ? "UP" : "DOWN";
  const message = isUp
    ? "Endpoint responded with an expected status code."
    : result.errorMessage ?? (
      result.statusCode === null
        ? "Endpoint did not return an HTTP response."
        : `Endpoint returned HTTP ${result.statusCode}.`
    );

  await ProjectModel.updateOne(
    { _id: result.projectId, "endpoints._id": result.endpointId },
    {
      $set: {
        "endpoints.$.currentStatus": result.status,
        "endpoints.$.lastStatusCode": result.statusCode,
        "endpoints.$.lastResponseTimeMs": result.responseTimeMs,
        "endpoints.$.lastError": result.errorMessage,
        "endpoints.$.lastCheckedAt": result.checkedAt,
      },
    },
  ).exec();

  if (!isUp) {
    const existing = await EndpointIncidentModel.findOne({
      endpointId: new Types.ObjectId(result.endpointId),
      resolved: false,
    }).exec();

    if (!existing) {
      try {
        await EndpointIncidentModel.create({
          projectId: new Types.ObjectId(result.projectId),
          endpointId: new Types.ObjectId(result.endpointId),
          endpoint: {
            name: endpoint.name,
            url: endpoint.url,
            method: endpoint.method,
          },
          detail: {
            message,
            error: result.errorMessage,
            responseTimeMs: result.responseTimeMs,
          },
          status: result.statusCode,
          startedAt: result.checkedAt,
          resolvedAt: null,
          resolveDurationMs: null,
          resolved: false,
          statusLabel: "DOWN",
        });
      } catch (error) {
        if (
          typeof error !== "object" ||
          error === null ||
          !("code" in error) ||
          error.code !== 11000
        ) {
          throw error;
        }
      }
    } else {
      existing.status = result.statusCode;
      existing.detail = {
        message,
        error: result.errorMessage,
        responseTimeMs: result.responseTimeMs,
      };
      existing.endpoint = {
        name: endpoint.name,
        url: endpoint.url,
        method: endpoint.method,
      };
      await existing.save();
    }
    return;
  }

  const incident = await EndpointIncidentModel.findOne({
    endpointId: new Types.ObjectId(result.endpointId),
    resolved: false,
  }).exec();

  if (incident) {
    incident.resolved = true;
    incident.statusLabel = "UP";
    incident.resolvedAt = result.checkedAt;
    incident.resolveDurationMs = Math.max(
      0,
      result.checkedAt.getTime() - incident.startedAt.getTime(),
    );
    incident.detail = {
      message: "Endpoint recovered and returned an expected status code.",
      error: null,
      responseTimeMs: result.responseTimeMs,
    };
    incident.status = result.statusCode;
    await incident.save();
  }
}
