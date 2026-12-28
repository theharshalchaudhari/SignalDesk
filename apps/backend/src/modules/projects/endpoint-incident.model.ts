import mongoose, { type Types } from "mongoose";

export interface EndpointIncidentRecord {
  projectId: Types.ObjectId;
  endpointId: Types.ObjectId;
  endpoint: {
    name: string;
    url: string;
    method: string;
  };
  detail: {
    message: string;
    error: string | null;
    responseTimeMs: number | null;
  };
  status: number | null;
  startedAt: Date;
  resolvedAt: Date | null;
  resolveDurationMs: number | null;
  resolved: boolean;
  statusLabel: "DOWN" | "UP";
}

const endpointIncidentSchema = new mongoose.Schema<EndpointIncidentRecord>({
  projectId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  endpointId: { type: mongoose.Schema.Types.ObjectId, required: true },
  endpoint: {
    name: { type: String, required: true },
    url: { type: String, required: true },
    method: { type: String, required: true },
  },
  detail: {
    message: { type: String, required: true },
    error: { type: String, default: null },
    responseTimeMs: { type: Number, default: null },
  },
  status: { type: Number, default: null },
  startedAt: { type: Date, required: true },
  resolvedAt: { type: Date, default: null },
  resolveDurationMs: { type: Number, default: null },
  resolved: { type: Boolean, default: false, index: true },
  statusLabel: { type: String, enum: ["DOWN", "UP"], default: "DOWN" },
}, { timestamps: true, versionKey: false });

endpointIncidentSchema.index(
  { endpointId: 1 },
  { unique: true, partialFilterExpression: { resolved: false } },
);
endpointIncidentSchema.index({ projectId: 1, startedAt: -1 });

export const EndpointIncidentModel: mongoose.Model<EndpointIncidentRecord> =
  mongoose.models.EndpointIncident ||
  mongoose.model<EndpointIncidentRecord>("EndpointIncident", endpointIncidentSchema);
