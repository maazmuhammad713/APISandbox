import { NextRequest } from "next/server";
import { ProjectModel } from "@mockapi/db";
import { generateApiKey } from "@mockapi/auth";
import { parseSchema } from "@mockapi/schema";
import { ValidationError } from "@mockapi/errors";
import { ensureDB } from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import { ok, error } from "@/lib/response";
import mongoose from "mongoose";

export async function GET(req: NextRequest) {
  try {
    await ensureDB();
    const { userId } = getAuthUser(req);
    const projects = await ProjectModel.find({ ownerId: userId });
    return ok(projects);
  } catch (err) {
    return error(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureDB();
    const { userId } = getAuthUser(req);
    const { name, description, schema } = await req.json();

    if (!name) throw new ValidationError("Project name is required");
    if (!schema) throw new ValidationError("Project schema is required");

    const validatedSchema = parseSchema(schema);
    const apiKey = generateApiKey();
    const projectId = new mongoose.Types.ObjectId().toString();

    const project = await ProjectModel.create({
      _id: projectId,
      name,
      description,
      ownerId: userId,
      projectSchema: validatedSchema,
      apiKey,
      baseUrl: `/api/mock`,
    });

    return ok(project, 201);
  } catch (err) {
    return error(err);
  }
}
