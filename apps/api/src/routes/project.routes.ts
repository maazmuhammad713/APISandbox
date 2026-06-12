import { Router, Request, Response, NextFunction } from "express";
import { ProjectModel } from "@mockapi/db";
import { generateApiKey } from "@mockapi/auth";
import { parseSchema } from "@mockapi/schema";
import { ValidationError, NotFoundError, ForbiddenError } from "@mockapi/errors";
import { requireAuth, AuthRequest } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);

// GET /projects
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as AuthRequest).user;
    const projects = await ProjectModel.find({ ownerId: userId });
    res.json({ success: true, data: projects });
  } catch (err) {
    next(err);
  }
});

// POST /projects
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as AuthRequest).user;
    const { name, description, schema } = req.body as {
      name: string;
      description?: string;
      schema: unknown;
    };

    if (!name) throw new ValidationError("Project name is required");
    if (!schema) throw new ValidationError("Project schema is required");

    const validatedSchema = parseSchema(schema);
    const apiKey = generateApiKey();
    const projectId = new (await import("mongoose")).default.Types.ObjectId().toString();

    const project = await ProjectModel.create({
      _id: projectId,
      name,
      description,
      ownerId: userId,
      projectSchema: validatedSchema,
      apiKey,
      baseUrl: `/mock/${projectId}`,
    });

    res.status(201).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
});

// GET /projects/:id
router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as AuthRequest).user;
    const project = await ProjectModel.findById(req.params.id);

    if (!project) throw new NotFoundError("Project", req.params.id);
    if (project.ownerId !== userId) throw new ForbiddenError();

    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
});

// PATCH /projects/:id
router.patch("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as AuthRequest).user;
    const project = await ProjectModel.findById(req.params.id);

    if (!project) throw new NotFoundError("Project", req.params.id);
    if (project.ownerId !== userId) throw new ForbiddenError();

    const { name, description, schema, status } = req.body as {
      name?: string;
      description?: string;
      schema?: unknown;
      status?: string;
    };

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (status) project.status = status as typeof project.status;
    if (schema) project.projectSchema = parseSchema(schema);

    await project.save();
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
});

// DELETE /projects/:id
router.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as AuthRequest).user;
    const project = await ProjectModel.findById(req.params.id);

    if (!project) throw new NotFoundError("Project", req.params.id);
    if (project.ownerId !== userId) throw new ForbiddenError();

    await project.deleteOne();
    res.json({ success: true, message: "Project deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;
