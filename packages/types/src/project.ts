import { ProjectSchema } from "./schema";

export type ProjectStatus = "active" | "paused" | "archived";

export interface Project {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  schema: ProjectSchema;
  status: ProjectStatus;
  apiKey: string;
  baseUrl: string;       // e.g. /mock/:projectId
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProjectInput {
  name: string;
  description?: string;
  schema: ProjectSchema;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
  schema?: ProjectSchema;
  status?: ProjectStatus;
}
