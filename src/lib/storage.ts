import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { put as putVercelBlob } from "@vercel/blob";

export type UploadKind = "image" | "document";

const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

const DOCUMENT_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
};

export interface StoredFileResult {
  fileName: string;
  fileUrl: string;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
}

export function validateUploadFile(
  file: { name: string; type: string; size: number },
  kind: UploadKind,
  maxSizeMb: number
): { valid: true; mimeType: string; ext: string } | { valid: false; error: string } {
  const maxBytes = maxSizeMb * 1024 * 1024;
  if (file.size <= 0) {
    return { valid: false, error: "Uploaded file is empty." };
  }
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `File exceeds the ${maxSizeMb} MB limit.`,
    };
  }

  const extLower = path.extname(file.name).toLowerCase();
  let mime = file.type;

  // Fallback MIME inference for strict extension checking
  if (!mime || mime === "application/octet-stream") {
    if (extLower === ".pdf") mime = "application/pdf";
    else if (extLower === ".docx") {
      mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    } else if (extLower === ".jpg" || extLower === ".jpeg") mime = "image/jpeg";
    else if (extLower === ".png") mime = "image/png";
    else if (extLower === ".webp") mime = "image/webp";
    else if (extLower === ".svg") mime = "image/svg+xml";
  }

  const allowed = kind === "image" ? IMAGE_MIME_TYPES : DOCUMENT_MIME_TYPES;
  if (!allowed.has(mime)) {
    return {
      valid: false,
      error:
        kind === "image"
          ? "Only JPG, PNG, WebP, or SVG images are allowed."
          : "Only PDF (.pdf) or Word (.docx) documents are allowed.",
    };
  }

  const expectedExt = EXT_BY_MIME[mime] ?? extLower;
  if (
    kind === "document" &&
    extLower !== ".pdf" &&
    extLower !== ".docx"
  ) {
    return { valid: false, error: "Only .pdf or .docx files are accepted." };
  }

  return { valid: true, mimeType: mime, ext: expectedExt };
}

export async function storeUploadedFile(
  file: File,
  kind: UploadKind,
  folder: string,
  maxSizeMb: number
): Promise<StoredFileResult> {
  const check = validateUploadFile(
    { name: file.name, type: file.type, size: file.size },
    kind,
    maxSizeMb
  );
  if (!check.valid) {
    throw new Error(check.error);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const safeFolder = folder.replace(/[^a-z0-9/_-]/gi, "");
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${check.ext}`;
  const storageKey = `${safeFolder}/${uniqueName}`;
  const provider = (process.env.STORAGE_PROVIDER || "local").toLowerCase();

  if (provider === "vercel-blob" && process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await putVercelBlob(storageKey, buffer, {
      access: "public",
      contentType: check.mimeType,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return {
      fileName: file.name,
      fileUrl: blob.url,
      storageKey,
      mimeType: check.mimeType,
      sizeBytes: buffer.length,
    };
  }

  if (
    provider === "s3" &&
    process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY
  ) {
    const client = new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT || undefined,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
      },
    });
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: storageKey,
        Body: buffer,
        ContentType: check.mimeType,
      })
    );
    const base = (process.env.S3_PUBLIC_BASE_URL || "").replace(/\/$/, "");
    const fileUrl = base ? `${base}/${storageKey}` : `s3://${process.env.S3_BUCKET}/${storageKey}`;
    return {
      fileName: file.name,
      fileUrl,
      storageKey,
      mimeType: check.mimeType,
      sizeBytes: buffer.length,
    };
  }

  // Local storage fallback
  if (kind === "image") {
    const diskDir = path.join(process.cwd(), "public", "uploads", safeFolder);
    await fs.mkdir(diskDir, { recursive: true });
    await fs.writeFile(path.join(diskDir, uniqueName), buffer);
    return {
      fileName: file.name,
      fileUrl: `/uploads/${storageKey}`,
      storageKey,
      mimeType: check.mimeType,
      sizeBytes: buffer.length,
    };
  }

  // Documents stored outside public/ and served via authenticated API
  const privateDir = path.join(process.cwd(), "storage", "uploads", safeFolder);
  await fs.mkdir(privateDir, { recursive: true });
  await fs.writeFile(path.join(privateDir, uniqueName), buffer);
  return {
    fileName: file.name,
    fileUrl: `/api/files/${storageKey}`,
    storageKey,
    mimeType: check.mimeType,
    sizeBytes: buffer.length,
  };
}
