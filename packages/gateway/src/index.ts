import { Router, Request, Response, NextFunction } from "express";
import { ProjectSchema, PaginationQuery } from "@mockapi/types";
import { AppError, InvalidApiKeyError } from "@mockapi/errors";
import { getResource } from "@mockapi/schema";
import { applySimulation } from "@mockapi/simulator";
import { createLogger } from "@mockapi/logger";
import { cacheGet, cacheSet } from "@mockapi/cache";
import {
  handleList,
  handleGetById,
  handleCreate,
  handleUpdate,
  handleDelete,
} from "@mockapi/router";
import { GeneratedRecord } from "@mockapi/data-engine";
import Redis from "ioredis";

const logger = createLogger("gateway");

export interface GatewayProjectContext {
  projectId: string;
  schema: ProjectSchema;
  apiKey: string;
}

type ProjectResolver = (apiKey: string) => Promise<GatewayProjectContext | null>;

export interface GatewayOptions {
  redis?: Redis;
  cacheTtlSeconds?: number;
}

export function createGateway(
  resolveProject: ProjectResolver,
  options: GatewayOptions = {}
): Router {
  const { redis, cacheTtlSeconds = 300 } = options;
  const router = Router();

  // resolve project from API key — cache in Redis if available
  router.use(async (req: Request, res: Response, next: NextFunction) => {
    const apiKey = req.headers["x-api-key"] as string;
    if (!apiKey) return next(new InvalidApiKeyError());

    try {
      let project: GatewayProjectContext | null = null;

      if (redis) {
        const cacheKey = `project:apikey:${apiKey}`;
        project = await cacheGet<GatewayProjectContext>(redis, cacheKey);

        if (!project) {
          project = await resolveProject(apiKey);
          if (project) await cacheSet(redis, cacheKey, project, cacheTtlSeconds);
        }
      } else {
        project = await resolveProject(apiKey);
      }

      if (!project) return next(new InvalidApiKeyError());

      (req as Request & { project: GatewayProjectContext }).project = project;
      next();
    } catch (err) {
      next(err);
    }
  });

  // GET /mock/:resource
  router.get("/:resource", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { project } = req as Request & { project: GatewayProjectContext };
      const resource = getResource(project.schema, req.params.resource);
      const simKey = `${project.projectId}:${resource.name}`;

      await applySimulation(simKey, resource.behavior, redis);

      const query: PaginationQuery = {
        page:      req.query.page      ? Number(req.query.page)  : 1,
        limit:     req.query.limit     ? Number(req.query.limit) : 10,
        sortBy:    req.query.sortBy    as string | undefined,
        sortOrder: req.query.sortOrder as "asc" | "desc" | undefined,
      };

      const result = handleList(project.projectId, resource, query);
      logger.info({ projectId: project.projectId, resource: resource.name, action: "list" });
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // GET /mock/:resource/:id
  router.get("/:resource/:id", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { project } = req as Request & { project: GatewayProjectContext };
      const resource = getResource(project.schema, req.params.resource);

      await applySimulation(`${project.projectId}:${resource.name}`, resource.behavior, redis);

      const result = handleGetById(project.projectId, resource, req.params.id);
      logger.info({ projectId: project.projectId, resource: resource.name, action: "getById" });
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // POST /mock/:resource
  router.post("/:resource", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { project } = req as Request & { project: GatewayProjectContext };
      const resource = getResource(project.schema, req.params.resource);

      await applySimulation(`${project.projectId}:${resource.name}`, resource.behavior, redis);

      const result = handleCreate(project.projectId, resource, req.body as GeneratedRecord);
      logger.info({ projectId: project.projectId, resource: resource.name, action: "create" });
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  // PATCH /mock/:resource/:id
  router.patch("/:resource/:id", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { project } = req as Request & { project: GatewayProjectContext };
      const resource = getResource(project.schema, req.params.resource);

      await applySimulation(`${project.projectId}:${resource.name}`, resource.behavior, redis);

      const result = handleUpdate(project.projectId, resource, req.params.id, req.body as GeneratedRecord);
      logger.info({ projectId: project.projectId, resource: resource.name, action: "update" });
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // DELETE /mock/:resource/:id
  router.delete("/:resource/:id", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { project } = req as Request & { project: GatewayProjectContext };
      const resource = getResource(project.schema, req.params.resource);

      await applySimulation(`${project.projectId}:${resource.name}`, resource.behavior, redis);

      const result = handleDelete(project.projectId, resource, req.params.id);
      logger.info({ projectId: project.projectId, resource: resource.name, action: "delete" });
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // error handler
  router.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json(err.toJSON());
    }
    logger.error({ err }, "Unhandled gateway error");
    res.status(500).json({ success: false, error: "INTERNAL_ERROR", message: "Something went wrong" });
  });

  return router;
}
