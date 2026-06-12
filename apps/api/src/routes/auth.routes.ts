import { Router, Request, Response, NextFunction } from "express";
import { UserModel } from "@mockapi/db";
import { hashPassword, verifyPassword, signToken } from "@mockapi/auth";
import { ValidationError } from "@mockapi/errors";
import { config } from "@mockapi/config";

const router = Router();

router.post("/register", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, name, password } = req.body as { email: string; name: string; password: string };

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
      config.JWT_SECRET,
      config.JWT_EXPIRES_IN
    );

    res.status(201).json({ success: true, data: { token, user } });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body as { email: string; password: string };

    if (!email || !password) {
      throw new ValidationError("email and password are required");
    }

    const user = await UserModel.findOne({ email: email.toLowerCase() }).select("+passwordHash");
    if (!user) throw new ValidationError("Invalid credentials");

    const valid = await verifyPassword(password, (user as typeof user & { passwordHash: string }).passwordHash);
    if (!valid) throw new ValidationError("Invalid credentials");

    const token = signToken(
      { userId: user.id, email: user.email, role: user.role },
      config.JWT_SECRET,
      config.JWT_EXPIRES_IN
    );

    res.json({ success: true, data: { token, user } });
  } catch (err) {
    next(err);
  }
});

export default router;
