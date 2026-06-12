import { Request, Response, NextFunction } from "express";
import { AppError } from "@mockapi/errors";
import { createLogger } from "@mockapi/logger";

const logger = createLogger("error-middleware");

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json(err.toJSON());
    return;
  }

  logger.error({ err }, "Unhandled error");
  res.status(500).json({
    success: false,
    error: "INTERNAL_ERROR",
    message: "Something went wrong",
  });
}
