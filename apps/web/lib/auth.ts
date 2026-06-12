import { NextRequest } from "next/server";
import { verifyToken, extractBearerToken } from "@mockapi/auth";
import { AuthTokenPayload } from "@mockapi/types";

export function getAuthUser(req: NextRequest): AuthTokenPayload {
  const token = extractBearerToken(req.headers.get("authorization") ?? undefined);
  return verifyToken(token, process.env.JWT_SECRET!);
}
