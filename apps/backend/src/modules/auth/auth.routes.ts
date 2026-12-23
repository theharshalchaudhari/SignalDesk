
import { Router, type RequestHandler } from "express";

export const authRoutes: ReturnType<typeof Router> = Router();

const getSession: RequestHandler = (req, res): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: "UNAUTHENTICATED",
      message: "Authentication required.",
    });
    return;
  }

  res.status(200).json({
    success: true,
    user: {
      uid: req.user.uid,
      email: req.user.email ?? null,
      emailVerified: req.user.emailVerified,
      name: req.user.name ?? null,
      picture: req.user.picture ?? null,
    },
  });
};

const logout: RequestHandler = (_req, res): void => {
  res.status(200).json({
    success: true,
    message: "Sign out using the Firebase client SDK.",
  });
};

authRoutes.get("/session", getSession);
authRoutes.post("/logout", logout);
