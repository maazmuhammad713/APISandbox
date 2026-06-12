import { Request, Response, NextFunction } from "express";
import { verifyToken, extractBearerToken } from "@mockapi/auth";
import { AuthTokenPayload } from "@mockapi/types";
import { config } from "@mockapi/config";

export interface AuthRequest extends Request {
  user: AuthTokenPayload;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  try {
    const token = extractBearerToken(req.headers.authorization);
    const payload = verifyToken(token, config.JWT_SECRET);
    (req as AuthRequest).user = payload;
    next();
  } catch (err) {
    next(err);
  }
}
