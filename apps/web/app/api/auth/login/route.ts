import { NextRequest } from "next/server";
import { UserModel } from "@mockapi/db";
import { verifyPassword, signToken } from "@mockapi/auth";
import { ValidationError } from "@mockapi/errors";
import { ensureDB } from "@/lib/db";
import { ok, error } from "@/lib/response";

export async function POST(req: NextRequest) {
  try {
    await ensureDB();
    const { email, password } = await req.json();

    if (!email || !password) {
      throw new ValidationError("email and password are required");
    }

    const user = await UserModel.findOne({ email: email.toLowerCase() }).select("+passwordHash");
    if (!user) throw new ValidationError("Invalid credentials");

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) throw new ValidationError("Invalid credentials");

    const token = signToken(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      process.env.JWT_EXPIRES_IN ?? "7d"
    );

    return ok({ token, user });
  } catch (err) {
    return error(err);
  }
}
