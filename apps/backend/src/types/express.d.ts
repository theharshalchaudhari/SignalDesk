import type { AuthenticatedUser } from "../middleware/auth.js";

declare global {
  namespace Express {
    interface User extends AuthenticatedUser {}
    interface Request {
      projectApiKey?: string;
    }
  }
}

export {};
