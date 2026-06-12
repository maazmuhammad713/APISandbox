import mongoose, { Schema, Document } from "mongoose";
import { ProjectSchema, ProjectStatus } from "@mockapi/types";

export interface ProjectDocument extends Document {
  name: string;
  description?: string;
  ownerId: string;
  projectSchema: ProjectSchema;  // renamed to avoid conflict with mongoose Document.schema
  status: ProjectStatus;
  apiKey: string;
  baseUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

const FieldDefinitionSchema = new Schema(
  {
    name:       { type: String, required: true },
    type:       { type: String, required: true },
    required:   { type: Boolean, default: true },
    min:        { type: Number },
    max:        { type: Number },
    past:       { type: Boolean },
    future:     { type: Boolean },
    values:     [{ type: String }],
    relationTo: { type: String },
  },
  { _id: false }
);

const BehaviorConfigSchema = new Schema(
  {
    latency:   { min: Number, max: Number },
    errorRate: { type: Number },
    rateLimit: { type: Number },
  },
  { _id: false }
);

const ResourceSchema = new Schema(
  {
    name:     { type: String, required: true },
    fields:   [FieldDefinitionSchema],
    behavior: BehaviorConfigSchema,
  },
  { _id: false }
);

const ProjectMongoSchema = new Schema<ProjectDocument>(
  {
    name:          { type: String, required: true },
    description:   { type: String },
    ownerId:       { type: String, required: true },
    projectSchema: { resources: [ResourceSchema] },
    status:        { type: String, enum: ["active", "paused", "archived"] satisfies ProjectStatus[], default: "active" },
    apiKey:        { type: String, required: true, unique: true },
    baseUrl:       { type: String, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const r = ret as any;
        r.id = r._id;
        r._id = undefined;
        r.__v = undefined;
      },
    },
  }
);

ProjectMongoSchema.index({ ownerId: 1 });
ProjectMongoSchema.index({ apiKey: 1 });

export const ProjectModel = mongoose.model<ProjectDocument>("Project", ProjectMongoSchema);
