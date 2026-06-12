import mongoose, { Schema, Document } from "mongoose";
import { UserRole } from "@mockapi/types";

export interface UserDocument extends Document {
  email: string;
  name: string;
  role: UserRole;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<UserDocument>(
  {
    email:        { type: String, required: true, unique: true, lowercase: true },
    name:         { type: String, required: true },
    role:         { type: String, enum: ["admin", "user"], default: "user" },
    passwordHash: { type: String, required: true, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const r = ret as any;
        r.id = r._id;
        r._id = undefined;
        r.__v = undefined;
        r.passwordHash = undefined;
      },
    },
  }
);

export const UserModel =
  (mongoose.models["User"] as mongoose.Model<UserDocument>) ||
  mongoose.model<UserDocument>("User", UserSchema);
