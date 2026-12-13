import { NextRequest } from "next/server";
import { ProjectModel } from "@mockapi/db";
import { parseSchema } from "@mockapi/schema";
import { NotFoundError, ForbiddenError } from "@mockapi/errors";
import { ensureDB } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import { clearProjectCache } from "@/lib/project-cache";
import { ok, error } from "@/lib/response";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await ensureDB();
    const { userId } = getAuthUser(req);
    const { id } = await params;
    const project = await ProjectModel.findById(id);

    if (!project) throw new NotFoundError("Project", id);
    if (project.ownerId !== userId) throw new ForbiddenError();

    return ok(project);
  } catch (err) {
    return error(err);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await ensureDB();
    const { userId } = getAuthUser(req);
    const { id } = await params;
    const project = await ProjectModel.findById(id);

    if (!project) throw new NotFoundError("Project", id);
    if (project.ownerId !== userId) throw new ForbiddenError();

    const { name, description, schema, status } = await req.json();

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (status) project.status = status;
    if (schema) project.projectSchema = parseSchema(schema);

    await project.save();
    await clearProjectCache(project.apiKey);
    return ok(project);
  } catch (err) {
    return error(err);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await ensureDB();
    const { userId } = getAuthUser(req);
    const { id } = await params;
    const project = await ProjectModel.findById(id);

    if (!project) throw new NotFoundError("Project", id);
    if (project.ownerId !== userId) throw new ForbiddenError();

    await project.deleteOne();
    await clearProjectCache(project.apiKey);
    return ok({ message: "Project deleted" });
  } catch (err) {
    return error(err);
  }
}
