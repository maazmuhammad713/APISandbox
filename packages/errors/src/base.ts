import { ErrorCode, HTTP_STATUS } from "./codes";

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = HTTP_STATUS[code];
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON() {
    return {
      success: false,
      error: this.code,
      message: this.message,
      ...(this.details ? { details: this.details } : {}),
    };
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(
      ErrorCode.NOT_FOUND,
      id ? `${resource} with id "${id}" not found` : `${resource} not found`
    );
    this.name = "NotFoundError";
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(ErrorCode.VALIDATION_ERROR, message, details);
    this.name = "ValidationError";
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized") {
    super(ErrorCode.UNAUTHORIZED, message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Forbidden") {
    super(ErrorCode.FORBIDDEN, message);
    this.name = "ForbiddenError";
  }
}

export class InvalidApiKeyError extends AppError {
  constructor() {
    super(ErrorCode.INVALID_API_KEY, "Invalid or missing API key");
    this.name = "InvalidApiKeyError";
  }
}

export class RateLimitError extends AppError {
  constructor() {
    super(ErrorCode.RATE_LIMIT_EXCEEDED, "Rate limit exceeded");
    this.name = "RateLimitError";
  }
}

export class SimulatedError extends AppError {
  constructor(message = "Simulated server error") {
    super(ErrorCode.SIMULATED_ERROR, message);
    this.name = "SimulatedError";
  }
}

export class InvalidSchemaError extends AppError {
  constructor(message: string, details?: unknown) {
    super(ErrorCode.INVALID_SCHEMA, message, details);
    this.name = "InvalidSchemaError";
  }
}
