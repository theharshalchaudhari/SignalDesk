
import mongoose from "mongoose";
import type { UserRecord } from "./users.repository.js";

const userSchema = new mongoose.Schema<UserRecord>(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      index: true,
    },
    email: {
      type: String,
      default: null,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      default: null,
      trim: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    profileImage: {
      type: String,
      default: null,
    },
    roles: {
      type: [String],
      default: ["user"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const UserModel: mongoose.Model<UserRecord> =
  mongoose.models.User || mongoose.model<UserRecord>("User", userSchema);
