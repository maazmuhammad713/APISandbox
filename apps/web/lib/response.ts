import { NextResponse } from "next/server";
import { AppError } from "@mockapi/errors";

export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ success: true, data }, { status });
}

export function error(err: unknown): NextResponse {
  if (err instanceof AppError) {
    return NextResponse.json(err.toJSON(), { status: err.statusCode });
  }
  console.error(err);
  return NextResponse.json(
    { success: false, error: "INTERNAL_ERROR", message: "Something went wrong" },
    { status: 500 }
  );
}
