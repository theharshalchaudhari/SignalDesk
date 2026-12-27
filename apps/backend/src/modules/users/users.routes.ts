import { Router, type RequestHandler } from "express";
import type { Router as ExpressRouter } from "express";
import { z } from "zod";
import { UsersService } from "./users.service.js";
import type { UpdateUserProfileInput } from "./users.types.js";
import { UserModel } from "./users.model.js";

const router: ExpressRouter = Router();
const usersService = new UsersService(UserModel);

const updateProfileSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120).optional(),
    phone: z.string().trim().min(7).max(20).nullable().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one profile field is required",
  });

const getProfile: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.uid;

    if (!userId) {
      res.status(401).json({
        error: "UNAUTHORIZED",
        message: "Authentication required.",
      });
      return;
    }

    const user = await usersService.getProfile(userId);

    if (!user) {
      res.status(404).json({
        error: "USER_NOT_FOUND",
        message: "User not found.",
      });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
};

const updateProfile: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.uid;

    if (!userId) {
      res.status(401).json({
        error: "UNAUTHORIZED",
        message: "Authentication required.",
      });
      return;
    }

    const parsed = updateProfileSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: "VALIDATION_ERROR",
        message: "Invalid profile update.",
        details: parsed.error.flatten(),
      });
      return;
    }

    const input: UpdateUserProfileInput = {};

    if (parsed.data.fullName !== undefined) {
      input.fullName = parsed.data.fullName;
    }

    if (Object.prototype.hasOwnProperty.call(parsed.data, "phone")) {
      input.phone = parsed.data.phone ?? null;
    }

    const user = await usersService.updateProfile(userId, input);

    if (!user) {
      res.status(404).json({
        error: "USER_NOT_FOUND",
        message: "User not found.",
      });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
};

router.get("/me", getProfile);
router.patch("/me", updateProfile);

export { router as usersRoutes };