
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const envFilePath = fileURLToPath(
  new URL("../../../../.env", import.meta.url),
);

if (existsSync(envFilePath)) {
  process.loadEnvFile(envFilePath);
}

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),

    PORT: z.coerce
      .number()
      .int()
      .min(1)
      .max(65535)
      .default(4000),

    HOST: z.string().default("0.0.0.0"),

    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),

    CORS_ORIGINS: z.string().default(""),

    // Firebase Admin configuration
    FIREBASE_PROJECT_ID: z.string().optional(),

    FIREBASE_CLIENT_EMAIL: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.string().email().optional(),
    ),

    FIREBASE_PRIVATE_KEY: z.string().optional(),

    // Storage configuration
    STORAGE_PROVIDER: z
      .enum(["cloudinary", "local"])
      .default("cloudinary"),

    CLOUDINARY_CLOUD_NAME: z.string().optional(),
    CLOUDINARY_API_KEY: z.string().optional(),
    CLOUDINARY_API_SECRET: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    const firebaseValues = [
      values.FIREBASE_PROJECT_ID,
      values.FIREBASE_CLIENT_EMAIL,
      values.FIREBASE_PRIVATE_KEY,
    ];

    const hasAnyFirebaseConfig = firebaseValues.some(
      (value) => value !== undefined && value.length > 0,
    );

    const hasCompleteFirebaseConfig = firebaseValues.every(
      (value) => value !== undefined && value.length > 0,
    );

    if (hasAnyFirebaseConfig && !hasCompleteFirebaseConfig) {
      ctx.addIssue({
        code: "custom",
        path: ["FIREBASE_PROJECT_ID"],
        message:
          "FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY must be configured together.",
      });
    }

    if (values.STORAGE_PROVIDER === "cloudinary") {
      const cloudinaryValues = [
        values.CLOUDINARY_CLOUD_NAME,
        values.CLOUDINARY_API_KEY,
        values.CLOUDINARY_API_SECRET,
      ];

      const hasAnyCloudinaryConfig = cloudinaryValues.some(
        (value) => value !== undefined && value.length > 0,
      );

      const hasCompleteCloudinaryConfig = cloudinaryValues.every(
        (value) => value !== undefined && value.length > 0,
      );

      if (hasAnyCloudinaryConfig && !hasCompleteCloudinaryConfig) {
        ctx.addIssue({
          code: "custom",
          path: ["CLOUDINARY_CLOUD_NAME"],
          message:
            "All Cloudinary credentials must be configured together.",
        });
      }
    }
  });

export const env = envSchema.parse(process.env);

export const corsOrigins = env.CORS_ORIGINS
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
