import { NextRequest, NextResponse } from "next/server";
import { ProjectModel } from "@mockapi/db";
import { getResource } from "@mockapi/schema";
import { applySimulation } from "@mockapi/simulator";
import { cacheGet, cacheSetIfAbsent } from "@mockapi/cache";
import { handleList, handleGetById, handleCreate, handleUpdate, handleDelete } from "@mockapi/router";
import { AppError, InvalidApiKeyError } from "@mockapi/errors";
import { ProjectSchema, PaginationQuery } from "@mockapi/types";
import { GeneratedRecord } from "@mockapi/data-engine";
import { ensureDB } from "@/lib/db";
import { projectCacheKey } from "@/lib/project-cache";
import { getRedis } from "@/lib/redis";
import { error } from "@/lib/response";

interface ProjectContext {
  projectId: string;
  schema: ProjectSchema;
}

async function resolveProject(apiKey: string): Promise<ProjectContext | null> {
  const redis = getRedis();
  const cacheKey = projectCacheKey(apiKey);

  const cached = await cacheGet<ProjectContext>(redis, cacheKey);
  if (cached) return cached;

  await ensureDB();
  const project = await ProjectModel.findOne({ apiKey, status: "active" });
  if (!project) return null;

  const ctx: ProjectContext = { projectId: project.id as string, schema: project.projectSchema };
  // Only if absent: the project may have changed since we read it (see clearProjectCache).
  await cacheSetIfAbsent(redis, cacheKey, ctx, 300);
  return ctx;
}

async function handle(req: NextRequest, slug: string[]): Promise<NextResponse> {
  const apiKey = req.headers.get("x-api-key");
  if (!apiKey) throw new InvalidApiKeyError();

  const project = await resolveProject(apiKey);
  if (!project) throw new InvalidApiKeyError();

  // slug[0] = resource name, slug[1] = id (optional)
  const [resourceName, id] = slug;
  const resource = getResource(project.schema, resourceName);
  const simKey = `${project.projectId}:${resource.name}`;
  const redis = getRedis();

  await applySimulation(simKey, resource.behavior, redis);

  const method = req.method;

  if (method === "GET" && !id) {
    const url = new URL(req.url);
    const query: PaginationQuery = {
      page:      url.searchParams.get("page")      ? Number(url.searchParams.get("page"))  : 1,
      limit:     url.searchParams.get("limit")     ? Number(url.searchParams.get("limit")) : 10,
      sortBy:    url.searchParams.get("sortBy")    ?? undefined,
      sortOrder: (url.searchParams.get("sortOrder") as "asc" | "desc") ?? undefined,
    };
    return NextResponse.json(handleList(project.projectId, resource, query));
  }

  if (method === "GET" && id) {
    return NextResponse.json(handleGetById(project.projectId, resource, id));
  }

  if (method === "POST") {
    const body = await req.json() as GeneratedRecord;
    return NextResponse.json(handleCreate(project.projectId, resource, body), { status: 201 });
  }

  if (method === "PATCH" && id) {
    const body = await req.json() as GeneratedRecord;
    return NextResponse.json(handleUpdate(project.projectId, resource, id, body));
  }

  if (method === "DELETE" && id) {
    return NextResponse.json(handleDelete(project.projectId, resource, id));
  }

  return NextResponse.json({ success: false, error: "METHOD_NOT_ALLOWED" }, { status: 405 });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string[] }> }) {
  try {
    const { slug } = await params;
    return await handle(req, slug);
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string[] }> }) {
  try {
    const { slug } = await params;
    return await handle(req, slug);
  } catch (err) {
    return handleError(err);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ slug: string[] }> }) {
  try {
    const { slug } = await params;
    return await handle(req, slug);
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ slug: string[] }> }) {
  try {
    const { slug } = await params;
    return await handle(req, slug);
  } catch (err) {
    return handleError(err);
  }
}

function handleError(err: unknown): NextResponse {
  if (err instanceof AppError) {
    return NextResponse.json(err.toJSON(), { status: err.statusCode });
  }
  return error(err);
}
