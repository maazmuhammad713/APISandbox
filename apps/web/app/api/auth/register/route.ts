import { NextRequest } from "next/server";
import { UserModel } from "@mockapi/db";
import { hashPassword, signToken } from "@mockapi/auth";
import { ValidationError } from "@mockapi/errors";
import { ensureDB } from "@/lib/db";
import { ok, error } from "@/lib/response";

export async function POST(req: NextRequest) {
  try {
    await ensureDB();
    const { email, name, password } = await req.json();

    if (!email || !name || !password) {
      throw new ValidationError("email, name, and password are required");
    }
    if (password.length < 8) {
      throw new ValidationError("Password must be at least 8 characters");
    }

    const exists = await UserModel.findOne({ email: email.toLowerCase() });
    if (exists) throw new ValidationError("Email already registered");

    const passwordHash = await hashPassword(password);
    const user = await UserModel.create({ email, name, passwordHash });

    const token = signToken(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      process.env.JWT_EXPIRES_IN ?? "7d"
    );

    return ok({ token, user }, 201);
  } catch (err) {
    return error(err);
  }
}
