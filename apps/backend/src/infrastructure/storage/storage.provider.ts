import { createHash } from "node:crypto";
import { env } from "../../config/env.js";

const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

interface CloudinaryUploadResponse {
  secure_url?: unknown;
  error?: { message?: unknown };
}

function getGoogleImageUrl(value: string): URL {
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    !/^lh[0-9]+\.googleusercontent\.com$/i.test(url.hostname) ||
    url.username ||
    url.password ||
    url.port
  ) {
    throw new Error(
      "Firebase returned an unsupported Google profile image URL",
    );
  }
  return url;
}

async function readImageResponse(response: Response): Promise<Buffer> {
  const contentLength = Number(response.headers.get("content-length") ?? "0");
  if (contentLength > MAX_PROFILE_IMAGE_BYTES) {
    throw new Error("Google profile image exceeds the 5 MB limit");
  }

  if (!response.body)
    throw new Error("Google profile image response has no body");

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_PROFILE_IMAGE_BYTES) {
        await reader.cancel();
        throw new Error("Google profile image exceeds the 5 MB limit");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  if (totalBytes === 0) throw new Error("Google profile image is empty");
  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)));
}

export async function storeGoogleProfileImage(
  imageUrl: string,
  firebaseUid: string,
): Promise<string> {
  const cloudName = env.CLOUDINARY_CLOUD_NAME;
  const apiKey = env.CLOUDINARY_API_KEY;
  const apiSecret = env.CLOUDINARY_API_SECRET;

  if (
    env.STORAGE_PROVIDER !== "cloudinary" ||
    !cloudName ||
    !apiKey ||
    !apiSecret
  ) {
    throw new Error("Cloudinary profile image storage is not configured");
  }

  const sourceUrl = getGoogleImageUrl(imageUrl);
  const sourceResponse = await fetch(sourceUrl, {
    method: "GET",
    redirect: "error",
    signal: AbortSignal.timeout(8_000),
    headers: { accept: "image/jpeg,image/png,image/webp,image/gif" },
  });

  if (!sourceResponse.ok) {
    throw new Error(
      `Google profile image request failed with status ${sourceResponse.status}`,
    );
  }

  const contentType = sourceResponse.headers
    .get("content-type")
    ?.split(";")[0]
    ?.trim()
    .toLowerCase();
  if (!contentType || !ALLOWED_IMAGE_TYPES.has(contentType)) {
    throw new Error("Google profile image has an unsupported content type");
  }

  const imageBuffer = await readImageResponse(sourceResponse);
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "signaldesk/profiles";
  const publicId = createHash("sha256").update(firebaseUid).digest("hex");
  const signaturePayload = `folder=${folder}&overwrite=true&public_id=${publicId}&timestamp=${timestamp}`;
  const signature = createHash("sha1")
    .update(`${signaturePayload}${apiSecret}`)
    .digest("hex");

  const imageBytes = new Uint8Array(imageBuffer.byteLength);
  imageBytes.set(imageBuffer);
  const form = new FormData();
  form.append(
    "file",
    new Blob([imageBytes], { type: contentType }),
    "google-profile-image",
  );
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("public_id", publicId);
  form.append("overwrite", "true");
  form.append("signature", signature);

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(15_000),
    },
  );

  const uploadResult = (await uploadResponse
    .json()
    .catch(() => null)) as CloudinaryUploadResponse | null;
  if (!uploadResponse.ok) {
    const message =
      typeof uploadResult?.error?.message === "string"
        ? uploadResult.error.message
        : `Cloudinary upload failed with status ${uploadResponse.status}`;
    throw new Error(message);
  }

  if (
    typeof uploadResult?.secure_url !== "string" ||
    !uploadResult.secure_url.startsWith("https://res.cloudinary.com/")
  ) {
    throw new Error("Cloudinary did not return a valid secure image URL");
  }

  return uploadResult.secure_url;
}
