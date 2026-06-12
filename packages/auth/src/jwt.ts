import jwt from "jsonwebtoken";
import { AuthTokenPayload } from "@mockapi/types";
import { UnauthorizedError } from "@mockapi/errors";

export function signToken(payload: AuthTokenPayload, secret: string, expiresIn: string): string {
  return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
}

export function verifyToken(token: string, secret: string): AuthTokenPayload {
  try {
    return jwt.verify(token, secret) as AuthTokenPayload;
  } catch {
    throw new UnauthorizedError("Invalid or expired token");
  }
}

export function extractBearerToken(authHeader?: string): string {
  if (!authHeader?.startsWith("Bearer ")) {
    throw new UnauthorizedError("Missing or malformed Authorization header");
  }
  return authHeader.slice(7);
}
