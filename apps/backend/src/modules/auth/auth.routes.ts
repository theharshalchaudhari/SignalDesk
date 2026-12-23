
import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { authenticate } from "../../middleware/auth.js";
import { getFirebaseAdminAuth } from "../../infrastructure/firebase/firebase-admin.js";
import { UserModel } from "../users/users.model.js";

export const authRoutes: ReturnType<typeof Router> = Router();

const firebaseLoginSchema = z
  .object({
    idToken: z.string().min(1).max(16_384),
    clientType: z.literal("web"),
  })
  .strict();

const firebaseLogin: RequestHandler = async (req, res, next): Promise<void> => {
  const parsed = firebaseLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "VALIDATION_ERROR",
      message: "A valid Firebase sign-in token is required.",
    });
    return;
  }

  try {
    const firebaseAuth = getFirebaseAdminAuth();
    if (!firebaseAuth) {
      res.status(503).json({
        error: "AUTH_SERVICE_UNAVAILABLE",
        message: "Authentication service is not configured.",
      });
      return;
    }

    const decodedToken = await firebaseAuth.verifyIdToken(parsed.data.idToken);
    if (!decodedToken.email || decodedToken.email_verified !== true) {
      res.status(403).json({
        error: "EMAIL_NOT_VERIFIED",
        message: "A verified email address is required.",
      });
      return;
    }

    const accessToken = await firebaseAuth.createSessionCookie(
      parsed.data.idToken,
      { expiresIn: 7 * 24 * 60 * 60 * 1000 },
    );

    res.status(200).json({
      accessToken,
      user: {
        id: decodedToken.uid,
        fullName: decodedToken.name ?? decodedToken.email,
        email: decodedToken.email,
        phone: decodedToken.phone_number ?? null,
      },
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof error.code === "string" &&
      error.code.startsWith("auth/")
    ) {
      res.status(401).json({
        error: "INVALID_TOKEN",
        message: "Invalid or expired authentication token.",
      });
      return;
    }

    next(error);
  }
};

const getSession: RequestHandler = async (req, res, next): Promise<void> => {
  const identity = req.user;

  if (!identity) {
    res.status(401).json({
      success: false,
      error: "UNAUTHENTICATED",
      message: "Authentication required.",
    });
    return;
  }

  try {
    const fullName = identity.name?.trim() || identity.email || "SignalDesk user";
    const user = await UserModel.findOneAndUpdate(
      { firebaseUid: identity.uid },
      {
        $set: {
          email: identity.email ?? null,
          fullName,
          phone: identity.phone ?? null,
          ...(identity.picture ? { profileImage: identity.picture } : {}),
        },
        $setOnInsert: {
          firebaseUid: identity.uid,
          roles: ["user"],
          isActive: true,
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      },
    ).exec();

    if (!user || !user.isActive) {
      res.status(403).json({
        success: false,
        error: "USER_DISABLED",
        message: "This SignalDesk account is disabled.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    next(error);
  }
};

const logout: RequestHandler = (_req, res): void => {
  res.status(200).json({
    success: true,
    message: "Sign out using the Firebase client SDK.",
  });
};

authRoutes.post("/firebase", firebaseLogin);
authRoutes.get("/session", authenticate, getSession);
authRoutes.post("/logout", logout);
