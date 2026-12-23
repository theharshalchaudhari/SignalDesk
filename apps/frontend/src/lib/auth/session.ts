export type signaldeskSessionUser = {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  profileImage: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readSessionUser(value: unknown): signaldeskSessionUser | null {
  if (!isRecord(value) || !isRecord(value.user)) return null;
  const user = value.user;
  if (
    typeof user.id !== "string" ||
    typeof user.fullName !== "string" ||
    (user.email !== null && typeof user.email !== "string") ||
    (user.phone !== null && typeof user.phone !== "string") ||
    (user.profileImage !== undefined &&
      user.profileImage !== null &&
      typeof user.profileImage !== "string")
  ) {
    return null;
  }
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    profileImage:
      typeof user.profileImage === "string" ? user.profileImage : null,
  };
}
