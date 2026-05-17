/**
 * Cloudflare R2 client (S3-compatible).
 *
 * Required env vars (set in .env.local):
 *   R2_ACCOUNT_ID
 *   R2_ACCESS_KEY_ID
 *   R2_SECRET_ACCESS_KEY
 *   R2_BUCKET
 *   R2_PUBLIC_URL_BASE   e.g. https://pub-<id>.r2.dev  (or your custom domain)
 *
 * Get keys: Cloudflare dashboard → R2 → Manage R2 API tokens.
 * Make the bucket public (R2 → bucket → Settings → Public access).
 */
import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import crypto from "node:crypto";

let _client: S3Client | null = null;

export function isR2Configured() {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET &&
      process.env.R2_PUBLIC_URL_BASE &&
      !process.env.R2_ACCOUNT_ID.includes("xxxx")
  );
}

export function getR2(): S3Client {
  if (_client) return _client;
  if (!isR2Configured()) {
    throw new Error(
      "Cloudflare R2 is not configured. Set R2_* env vars in .env.local."
    );
  }
  _client = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
  return _client;
}

export interface UploadResult {
  key: string;
  url: string;
  size: number;
  contentType: string;
}

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/** Upload an image buffer to R2 and return the public URL. */
export async function uploadImageToR2(
  buffer: Buffer,
  contentType: string,
  originalName?: string
): Promise<UploadResult> {
  if (!ALLOWED_MIME.has(contentType)) {
    throw new Error(
      `Unsupported image type: ${contentType}. Allowed: ${[...ALLOWED_MIME].join(", ")}`
    );
  }
  if (buffer.length > MAX_BYTES) {
    throw new Error(
      `Image too large (${(buffer.length / 1024 / 1024).toFixed(1)} MB). Max ${MAX_BYTES / 1024 / 1024} MB.`
    );
  }

  const ext = contentType.split("/")[1] ?? "bin";
  const safeName = (originalName ?? "image")
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .slice(0, 40);
  const random = crypto.randomBytes(6).toString("hex");
  const key = `products/${Date.now()}-${random}-${safeName}.${ext}`;

  const client = getR2();
  await client.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET!,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  const base = process.env.R2_PUBLIC_URL_BASE!.replace(/\/$/, "");
  return {
    key,
    url: `${base}/${key}`,
    size: buffer.length,
    contentType,
  };
}

/** Delete an object from R2 by key. Best-effort. */
export async function deleteFromR2(key: string) {
  if (!isR2Configured()) return;
  try {
    await getR2().send(
      new DeleteObjectCommand({
        Bucket: process.env.R2_BUCKET!,
        Key: key,
      })
    );
  } catch (err) {
    console.warn("R2 delete failed", key, err);
  }
}

/**
 * Given a full R2 public URL, recover the object key (or null if it doesn't
 * belong to our bucket).
 */
export function r2KeyFromUrl(url: string): string | null {
  const base = process.env.R2_PUBLIC_URL_BASE;
  if (!base) return null;
  if (!url.startsWith(base.replace(/\/$/, ""))) return null;
  return url.slice(base.replace(/\/$/, "").length + 1);
}
