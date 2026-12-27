import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export function createProjectApiKey() {
  const secret = randomBytes(32).toString("hex");
  const key = `sd_live_${secret}`;
  return {
    key,
    prefix: key.slice(0, 15),
    hash: hashProjectApiKey(key),
  };
}

export function hashProjectApiKey(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

export function safeHashEquals(left: string, right: string) {
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
