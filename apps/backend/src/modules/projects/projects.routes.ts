import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { ProjectModel } from "./projects.model.js";
import { createProjectApiKey, hashProjectApiKey } from "./project-key.js";
import { validMonitorUrl } from "./monitor-url.js";
import { recordEndpointCheck } from "./endpoint-monitoring.service.js";
import { EndpointIncidentModel } from "./endpoint-incident.model.js";
import { authenticate } from "../../middleware/auth.js";
import { env } from "../../config/env.js";

export const projectsRoutes = Router();

const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional(),
}).strict();

const createEndpointSchema = z.object({
  name: z.string().trim().min(2).max(80),
  url: z.string().url().max(2048),
  method: z.enum(["GET", "POST", "PUT", "PATCH", "HEAD"]).default("GET"),
  intervalMs: z.number().int().min(15_000).max(86_400_000).default(60_000),
  timeoutMs: z.number().int().min(1_000).max(30_000).default(10_000),
  expectedStatusCodes: z.array(z.number().int().min(100).max(599)).min(1).max(10).default([200]),
}).strict();

const statusSchema = z.object({
  endpointId: z.string().regex(/^[a-f\d]{24}$/i),
  status: z.enum(["healthy", "degraded", "down", "unknown"]),
  responseTimeMs: z.number().int().min(0).max(120_000).nullable().optional(),
  statusCode: z.number().int().min(100).max(599).nullable().optional(),
  errorMessage: z.string().max(500).nullable().optional(),
  checkedAt: z.string().datetime().optional(),
}).strict();

const listProjectIncidents: RequestHandler = async (req, res, next) => {
  try {
    const project = await ProjectModel.findOne({
      _id: req.params.projectId,
      ownerUid: req.user!.uid,
    }).select("_id").lean().exec();

    if (!project) {
      res.status(404).json({ error: "PROJECT_NOT_FOUND" });
      return;
    }

    const incidents = await EndpointIncidentModel.find({ projectId: project._id })
      .sort({ startedAt: -1 })
      .limit(200)
      .lean()
      .exec();
    res.json({ incidents });
  } catch (error) { next(error); }
};

const listProjects: RequestHandler = async (req, res, next) => {
  try {
    const projects = await ProjectModel.find({ ownerUid: req.user!.uid })
      .sort({ createdAt: -1 })
      .select("name description apiKeyPrefix endpoints createdAt updatedAt")
      .lean()
      .exec();
    res.json({ projects });
  } catch (error) { next(error); }
};

const getProject: RequestHandler = async (req, res, next) => {
  try {
    const project = await ProjectModel.findOne({
      _id: req.params.projectId,
      ownerUid: req.user!.uid,
    }).select("name description apiKeyPrefix endpoints createdAt updatedAt").lean().exec();

    if (!project) {
      res.status(404).json({ error: "PROJECT_NOT_FOUND", message: "Project was not found." });
      return;
    }
    res.json({ project });
  } catch (error) { next(error); }
};

const createProject: RequestHandler = async (req, res, next) => {
  try {
    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "VALIDATION_ERROR", details: parsed.error.flatten() });
      return;
    }
    const apiKey = createProjectApiKey();
    const project = await ProjectModel.create({
      ownerUid: req.user!.uid,
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      apiKeyHash: apiKey.hash,
      apiKeyPrefix: apiKey.prefix,
      endpoints: [],
    });
    res.status(201).json({
      project: {
        id: project._id.toString(),
        name: project.name,
        description: project.description,
        apiKeyPrefix: project.apiKeyPrefix,
        endpoints: project.endpoints,
        createdAt: project.createdAt,
      },
      apiKey: apiKey.key,
    });
  } catch (error) { next(error); }
};

const addEndpoint: RequestHandler = async (req, res, next) => {
  try {
    const parsed = createEndpointSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "VALIDATION_ERROR", details: parsed.error.flatten() });
      return;
    }
    if (!validMonitorUrl(parsed.data.url, env.NODE_ENV)) {
      res.status(400).json({
        error: "INVALID_ENDPOINT_URL",
        message:
          "Endpoint URL must be public HTTP or HTTPS. In development, localhost demo URLs on ports 4003 and 4004 are allowed.",
      });
      return;
    }
    const project = await ProjectModel.findOneAndUpdate(
      { _id: req.params.projectId, ownerUid: req.user!.uid },
      { $push: { endpoints: { ...parsed.data, enabled: true } } },
      { new: true, runValidators: true },
    ).select("name endpoints").exec();
    if (!project) {
      res.status(404).json({ error: "PROJECT_NOT_FOUND" });
      return;
    }
    res.status(201).json({ endpoints: project.endpoints });
  } catch (error) { next(error); }
};

const rotateApiKey: RequestHandler = async (req, res, next) => {
  try {
    const apiKey = createProjectApiKey();
    const project = await ProjectModel.findOneAndUpdate(
      { _id: req.params.projectId, ownerUid: req.user!.uid },
      { $set: { apiKeyHash: apiKey.hash, apiKeyPrefix: apiKey.prefix } },
      { new: true },
    ).select("name apiKeyPrefix").exec();
    if (!project) {
      res.status(404).json({ error: "PROJECT_NOT_FOUND" });
      return;
    }
    res.json({ apiKey: apiKey.key, apiKeyPrefix: project.apiKeyPrefix });
  } catch (error) { next(error); }
};

const ingestStatus: RequestHandler = async (req, res, next) => {
  try {
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "VALIDATION_ERROR", details: parsed.error.flatten() });
      return;
    }
    const project = await ProjectModel.findOne({
      apiKeyHash: hashProjectApiKey(req.projectApiKey!),
    }).select("_id endpoints").exec();
    if (!project) {
      res.status(401).json({ error: "INVALID_API_KEY" });
      return;
    }
    const endpoint = project.endpoints.find((item) => item._id.toString() === parsed.data.endpointId);
    if (!endpoint) {
      res.status(404).json({ error: "ENDPOINT_NOT_FOUND" });
      return;
    }
    await recordEndpointCheck({
      projectId: project._id.toString(),
      endpointId: endpoint._id.toString(),
      status: parsed.data.status,
      responseTimeMs: parsed.data.responseTimeMs ?? null,
      statusCode: parsed.data.statusCode ?? null,
      errorMessage: parsed.data.errorMessage ?? null,
      checkedAt: parsed.data.checkedAt ? new Date(parsed.data.checkedAt) : new Date(),
    });
    res.status(202).json({ accepted: true });
  } catch (error) { next(error); }
};

export const projectApiKeyAuth: RequestHandler = (req, res, next) => {
  const authorization = req.header("authorization");
  const key = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!/^sd_live_[a-f\d]{64}$/i.test(key)) {
    res.status(401).json({ error: "INVALID_API_KEY" });
    return;
  }
  req.projectApiKey = key;
  next();
};

projectsRoutes.get("/", authenticate, listProjects);
projectsRoutes.post("/", authenticate, createProject);
projectsRoutes.get("/:projectId", authenticate, getProject);
projectsRoutes.get("/:projectId/incidents", authenticate, listProjectIncidents);
projectsRoutes.post("/:projectId/endpoints", authenticate, addEndpoint);
projectsRoutes.post("/:projectId/rotate-key", authenticate, rotateApiKey);
projectsRoutes.post("/ingest/status", projectApiKeyAuth, ingestStatus);
