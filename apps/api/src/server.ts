import express from "express";
import cors from "cors";
import helmet from "helmet";
import { config } from "@mockapi/config";
import { createLogger } from "@mockapi/logger";
import { connectDB, ProjectModel } from "@mockapi/db";
import { connectCache, getCache } from "@mockapi/cache";
import { createGateway } from "@mockapi/gateway";
import { errorMiddleware } from "./middleware/error.middleware";
import authRoutes from "./routes/auth.routes";
import projectRoutes from "./routes/project.routes";

const logger = createLogger("server");
const app = express();

app.use(helmet());
app.use(cors({ origin: config.CORS_ORIGIN }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ success: true, status: "ok", env: config.NODE_ENV });
});

app.use("/auth", authRoutes);
app.use("/projects", projectRoutes);

async function start() {
  // connect MongoDB
  await connectDB(config.MONGODB_URI);
  logger.info("Connected to MongoDB");

  // connect Redis
  await connectCache(config.REDIS_URL);
  const redis = getCache(config.REDIS_URL);
  logger.info("Connected to Redis");

  // mount gateway with Redis
  const gateway = createGateway(
    async (apiKey) => {
      const project = await ProjectModel.findOne({ apiKey, status: "active" });
      if (!project) return null;
      return {
        projectId: project.id as string,
        schema: project.projectSchema,
        apiKey,
      };
    },
    { redis, cacheTtlSeconds: 300 }
  );

  app.use("/mock", gateway);
  app.use(errorMiddleware);

  app.listen(config.PORT, () => {
    logger.info(`Server running on port ${config.PORT} [${config.NODE_ENV}]`);
  });
}

start().catch((err) => {
  logger.error({ err }, "Failed to start server");
  process.exit(1);
});
