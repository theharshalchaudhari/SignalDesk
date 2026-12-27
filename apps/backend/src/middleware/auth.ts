
import type {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import { getFirebaseAdminAuth } from "../infrastructure/firebase/firebase-admin.js";

export interface AuthenticatedUser {
  uid: string;
  email?: string;
  emailVerified: boolean;
  name?: string;
  picture?: string;
  phone?: string;
}

declare global {
  namespace Express {
    interface User extends AuthenticatedUser {}
  }
}

const unauthorized = (
  res: Response,
  error: string,
  message: string,
): void => {
  res.status(401).json({ error, message });
};

export const authenticate: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      unauthorized(
        res,
        "UNAUTHORIZED",
        "Authentication required.",
      );
      return;
    }

    const sessionCookie = authorization.slice(7).trim();

    if (!sessionCookie) {
      unauthorized(
        res,
        "UNAUTHORIZED",
        "Authentication token is missing.",
      );
      return;
    }

    const firebaseAuth = getFirebaseAdminAuth();

    if (!firebaseAuth) {
      res.status(503).json({
        error: "AUTH_SERVICE_UNAVAILABLE",
        message: "Authentication service is not configured.",
      });
      return;
    }

    const decodedToken = await firebaseAuth.verifySessionCookie(
      sessionCookie,
      true,
    );

    req.user = {
      uid: decodedToken.uid,
      ...(decodedToken.email
        ? { email: decodedToken.email }
        : {}),
      emailVerified: decodedToken.email_verified ?? false,
      ...(decodedToken.name
        ? { name: decodedToken.name }
        : {}),
      ...(decodedToken.picture
        ? { picture: decodedToken.picture }
        : {}),
      ...(decodedToken.phone_number
        ? { phone: decodedToken.phone_number }
        : {}),
    };

    next();
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof error.code === "string" &&
      error.code.startsWith("auth/")
    ) {
      unauthorized(
        res,
        "INVALID_TOKEN",
        "Invalid or expired authentication token.",
      );
      return;
    }

    next(error);
  }
};



export const requireRoles = (
  ...allowedRoles: string[]
): RequestHandler => {
  return (
    _req: Request,
    res: Response,
    _next: NextFunction,
  ): void => {
    if (allowedRoles.length === 0) {
      res.status(403).json({
        error: "FORBIDDEN",
        message: "No authorized roles configured.",
      });
      return;
    }

    res.status(403).json({
      error: "FORBIDDEN",
      message: "Role-based authorization is not configured.",
    });
  };
};
