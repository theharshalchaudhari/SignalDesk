export const ROLES = {
  CUSTOMER: "customer",
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
} as const;
export type Role = (typeof ROLES)[keyof typeof ROLES];
export interface AuthTokenPayload {
  sub: string;
  sessionId: string;
  roles: Role[];
  iat?: number;
  exp?: number;
}
export interface PublicUser {
  id: string;
  email: string | null;
  phone: string | null;
  fullName: string;
  roles: Role[];
  createdAt: string;
}
export interface AuthenticatedUser extends PublicUser {
  sessionId: string;
}
