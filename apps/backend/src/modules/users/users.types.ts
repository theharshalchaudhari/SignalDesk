import type { Role } from "../auth/auth.types.js";

export interface UserProfile {
  id: string;
  email: string | null;
  phone: string | null;
  fullName: string;
  profileImage: string | null;
  roles: Role[];
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserProfileInput {
  fullName?: string;
  phone?: string | null;
}
