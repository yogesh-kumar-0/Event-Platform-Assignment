import { model, Schema } from "mongoose";
import type { ObjectId, UserRole } from "../types/models.js";

export interface UserDocument {
  organizationId?: ObjectId;
  name: string;
  email: string;
  phone?: string;
  passwordHash?: string;
  googleId?: string;
  role: UserRole;
  emailVerified: boolean;
  profileCompleted: boolean;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    phone: { type: String, trim: true, maxlength: 30 },
    passwordHash: { type: String, select: false },
    googleId: { type: String, unique: true, sparse: true, select: false },
    role: {
      type: String,
      enum: ["owner", "admin", "member", "platform_admin"],
      default: "owner",
    },
    emailVerified: { type: Boolean, default: false },
    profileCompleted: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    lastLoginAt: Date,
  },
  { timestamps: true },
);

userSchema.index({ organizationId: 1, role: 1 });
export const UserModel = model<UserDocument>("User", userSchema);

export const isLegacyUsernameUniqueIndex = (index: {
  name?: string;
  key: Record<string, unknown>;
  unique?: boolean;
}): boolean =>
  index.name === "username_1" &&
  index.unique === true &&
  Object.keys(index.key).length === 1 &&
  index.key.username === 1;

const mongoErrorHasCode = (error: unknown, code: number): boolean =>
  error !== null &&
  typeof error === "object" &&
  "code" in error &&
  error.code === code;

export const removeLegacyUsernameIndex = async (): Promise<boolean> => {
  let indexes;
  try {
    indexes = await UserModel.collection.indexes();
  } catch (error) {
    if (mongoErrorHasCode(error, 26)) return false;
    throw error;
  }

  const legacyIndex = indexes.find(isLegacyUsernameUniqueIndex);
  if (!legacyIndex?.name) return false;

  try {
    await UserModel.collection.dropIndex(legacyIndex.name);
    return true;
  } catch (error) {
    if (mongoErrorHasCode(error, 27)) return false;
    throw error;
  }
};
