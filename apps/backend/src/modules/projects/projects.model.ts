import mongoose, { type Types } from "mongoose";

export interface ProjectEndpoint {
  _id: Types.ObjectId;
  name: string;
  url: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "HEAD";
  intervalMs: number;
  timeoutMs: number;
  expectedStatusCodes: number[];
  enabled: boolean;
  createdAt: Date;
}

export interface ProjectRecord {
  _id: Types.ObjectId;
  ownerUid: string;
  name: string;
  description: string | null;
  apiKeyHash: string;
  apiKeyPrefix: string;
  endpoints: ProjectEndpoint[];
  createdAt: Date;
  updatedAt: Date;
}

const endpointSchema = new mongoose.Schema<ProjectEndpoint>({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  url: { type: String, required: true, trim: true, maxlength: 2048 },
  method: { type: String, enum: ["GET", "POST", "PUT", "PATCH", "HEAD"], default: "GET" },
  intervalMs: { type: Number, min: 15_000, max: 86_400_000, default: 60_000 },
  timeoutMs: { type: Number, min: 1_000, max: 30_000, default: 10_000 },
  expectedStatusCodes: { type: [Number], default: [200] },
  enabled: { type: Boolean, default: true },
}, { timestamps: { createdAt: true, updatedAt: false } });

const projectSchema = new mongoose.Schema<ProjectRecord>({
  ownerUid: { type: String, required: true, index: true },
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  description: { type: String, default: null, maxlength: 500 },
  apiKeyHash: { type: String, required: true, unique: true, select: false },
  apiKeyPrefix: { type: String, required: true },
  endpoints: { type: [endpointSchema], default: [] },
}, { timestamps: true, versionKey: false });

projectSchema.index({ ownerUid: 1, createdAt: -1 });

export const ProjectModel: mongoose.Model<ProjectRecord> =
  mongoose.models.Project || mongoose.model<ProjectRecord>("Project", projectSchema);
