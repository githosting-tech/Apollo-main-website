// import { put, del } from "@vercel/blob";

// export const ALLOWED_IMAGE_TYPES = [
//   "image/jpeg",
//   "image/png",
//   "image/webp",
//   "image/gif",
// ];

// export const ALLOWED_DOCUMENT_TYPES = [
//   "application/pdf",
//   "application/msword",
//   "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
// ];

// export const ALLOWED_ALL_TYPES = [
//   ...ALLOWED_IMAGE_TYPES,
//   ...ALLOWED_DOCUMENT_TYPES,
// ];

// export const ALLOWED_FOLDERS = [
//   "doctors",
//   "case-studies",
//   "events",
//   "banners",
//   "health-library",
//   "specialties",
//   "resumes",
//   "general",
// ];

// const MIME_EXTENSION_MAP = {
//   "image/jpeg": ["jpg", "jpeg"],
//   "image/png": ["png"],
//   "image/webp": ["webp"],
//   "image/gif": ["gif"],
//   "application/pdf": ["pdf"],
//   "application/msword": ["doc"],
//   "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
// };

// /**
//  * Check if a URL points to a Vercel Blob resource
//  */
// export function isBlobUrl(url) {
//   if (typeof url !== "string") return false;
//   return (
//     url.includes(".blob.vercel-storage.com") ||
//     url.includes(".public.blob.vercel-storage.com")
//   );
// }

// /**
//  * Normalize and sanitize folder name
//  */
// export function sanitizeFolder(folder = "general") {
//   const clean = String(folder || "").trim().toLowerCase();
//   if (ALLOWED_FOLDERS.includes(clean)) return clean;
//   return "general";
// }

// /**
//  * Upload a file/buffer to Vercel Blob Storage
//  */
// export async function uploadToBlob(file, options = {}) {
//   const token = process.env.BLOB_READ_WRITE_TOKEN;
//   if (!token && process.env.NODE_ENV === "development") {
//     throw new Error(
//       "BLOB_READ_WRITE_TOKEN is missing. Please add your Vercel Blob Read/Write token to .env.local to enable uploads locally."
//     );
//   }

//   if (!file) {
//     throw new Error("No file provided for upload.");
//   }

//   const folder = sanitizeFolder(options.folder || "general");
//   const access = options.access === "private" ? "private" : "public";

//   // Determine file properties
//   const originalName = String(options.filename || file.name || "upload").trim();
//   const rawType = String(options.contentType || file.type || "").trim().toLowerCase();
//   const size = typeof file.size === "number" ? file.size : (file.length || 0);

//   if (size === 0) {
//     throw new Error("Cannot upload an empty file.");
//   }

//   // Determine allowed types
//   const allowedTypes = options.allowedTypes || (
//     folder === "resumes"
//       ? ALLOWED_ALL_TYPES
//       : folder === "health-library" && options.isDocument
//       ? ALLOWED_DOCUMENT_TYPES
//       : ALLOWED_ALL_TYPES
//   );

//   // Validate MIME type
//   let detectedType = rawType;
//   const rawExt = originalName.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "";

//   // If MIME type missing, infer from safe extension
//   if (!detectedType && rawExt) {
//     for (const [mime, exts] of Object.entries(MIME_EXTENSION_MAP)) {
//       if (exts.includes(rawExt)) {
//         detectedType = mime;
//         break;
//       }
//     }
//   }

//   if (detectedType && !allowedTypes.includes(detectedType)) {
//     throw new Error(
//       `Unsupported file format: ${detectedType}. Allowed formats: ${allowedTypes.join(", ")}`
//     );
//   }

//   // Validate size (default: 15MB for documents, 10MB for images, custom via options.maxSize)
//   const isDoc = ALLOWED_DOCUMENT_TYPES.includes(detectedType) || rawExt === "pdf" || rawExt === "doc" || rawExt === "docx";
//   const defaultMaxSize = isDoc ? 15 * 1024 * 1024 : 10 * 1024 * 1024;
//   const maxSize = options.maxSize || defaultMaxSize;

//   if (size > maxSize) {
//     const maxMb = Math.round(maxSize / (1024 * 1024));
//     throw new Error(`File size exceeds the limit of ${maxMb} MB.`);
//   }

//   // Safe unique filename: folder/YYYY-MM/timestamp-uuid.ext
//   const safeExt = rawExt || (MIME_EXTENSION_MAP[detectedType] ? MIME_EXTENSION_MAP[detectedType][0] : "bin");
//   const uniqueId = crypto.randomUUID().slice(0, 12);
//   const now = new Date();
//   const datePrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
//   const blobPathname = `${folder}/${datePrefix}/${Date.now()}-${uniqueId}.${safeExt}`;

//   // Execute put
//   const blob = await put(blobPathname, file, {
//     access,
//     addRandomSuffix: true,
//     contentType: detectedType || undefined,
//   });

//   return {
//     url: blob.url,
//     downloadUrl: blob.downloadUrl || blob.url,
//     pathname: blob.pathname,
//     filename: originalName,
//     contentType: detectedType || blob.contentType,
//     size,
//     uploadedAt: new Date().toISOString(),
//   };
// }

// /**
//  * Safely delete a file from Vercel Blob Storage
//  */
// export async function deleteFromBlob(url) {
//   if (!url || !isBlobUrl(url)) {
//     return; // Do nothing if it's not a Vercel Blob URL (e.g. /images/... or external CDN)
//   }

//   try {
//     await del(url);
//   } catch (error) {
//     // Log warning without breaking the caller
//     console.warn("Failed to delete blob:", url, error?.message || error);
//   }
// }











import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export const ALLOWED_DOCUMENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const ALLOWED_ALL_TYPES = [
  ...ALLOWED_IMAGE_TYPES,
  ...ALLOWED_DOCUMENT_TYPES,
];

export const ALLOWED_FOLDERS = [
  "doctors",
  "case-studies",
  "events",
  "banners",
  "health-library",
  "specialties",
  "resumes",
  "general",
];

const MIME_EXTENSION_MAP = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "image/gif": ["gif"],
  "application/pdf": ["pdf"],
  "application/msword": ["doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
};

const EXTENSION_MIME_MAP = Object.fromEntries(
  Object.entries(MIME_EXTENSION_MAP).flatMap(([mime, extensions]) =>
    extensions.map((extension) => [extension, mime])
  )
);

const PUBLIC_UPLOAD_DIR = path.join(
  process.cwd(),
  "public",
  "assets",
  "uploads"
);

const PUBLIC_UPLOAD_URL = "/assets/uploads";

export function isBlobUrl(url) {
  if (typeof url !== "string") return false;

  return (
    url.includes(".blob.vercel-storage.com") ||
    url.includes(".public.blob.vercel-storage.com")
  );
}

export function sanitizeFolder(folder = "general") {
  const clean = String(folder || "")
    .trim()
    .toLowerCase();

  return ALLOWED_FOLDERS.includes(clean) ? clean : "general";
}

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getSafeFilePath(url) {
  if (typeof url !== "string" || !url.trim()) {
    return null;
  }

  // Existing Vercel Blob files are stored externally.
  if (isBlobUrl(url)) {
    return null;
  }

  let pathname;

  try {
    pathname = url.startsWith("http")
      ? new URL(url).pathname
      : url.split("?")[0].split("#")[0];
    
    pathname = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  if (!pathname.startsWith(`${PUBLIC_UPLOAD_URL}/`)) {
    return null;
  }

  const relativePath = pathname.slice(
    PUBLIC_UPLOAD_URL.length + 1
  );

  const resolvedPath = path.resolve(
    PUBLIC_UPLOAD_DIR,
    relativePath
  );

  if (
    resolvedPath === PUBLIC_UPLOAD_DIR ||
    !resolvedPath.startsWith(PUBLIC_UPLOAD_DIR + path.sep)
  ) {
    return null;
  }

  return resolvedPath;
}

/**
 * Upload a file to GoDaddy local storage.
 * Files are stored inside public/assets/uploads.
 */
export async function uploadToBlob(file, options = {}) {
  if (!file) {
    throw createError("No file provided for upload.");
  }

  const folder = sanitizeFolder(options.folder || "general");

  const originalName = String(
    options.filename || file.name || "upload"
  ).trim();

  const rawType = String(
    options.contentType || file.type || ""
  ).trim().toLowerCase();

  const size =
    typeof file.size === "number"
      ? file.size
      : file.length || 0;

  if (!size || size <= 0) {
    throw createError("Cannot upload an empty file.");
  }

  const rawExt =
    originalName
      .split(".")
      .pop()
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "") || "";

  let detectedType = rawType;

  // Infer MIME type if browser does not provide one.
  if (
    !detectedType ||
    detectedType === "application/octet-stream"
  ) {
    detectedType = EXTENSION_MIME_MAP[rawExt] || "";
  }

  const allowedTypes =
    options.allowedTypes ||
    (folder === "resumes"
      ? ALLOWED_ALL_TYPES
      : folder === "health-library" && options.isDocument
        ? ALLOWED_DOCUMENT_TYPES
        : ALLOWED_ALL_TYPES);

  if (!detectedType || !allowedTypes.includes(detectedType)) {
    throw createError(
      `Unsupported file format. Allowed formats: ${allowedTypes.join(", ")}`
    );
  }

  // Ensure extension matches the detected MIME type.
  const validExtensions = MIME_EXTENSION_MAP[detectedType];

  if (!validExtensions || !validExtensions.includes(rawExt)) {
    throw createError("File extension does not match its file type.");
  }

  const isDoc = ALLOWED_DOCUMENT_TYPES.includes(detectedType);

  const defaultMaxSize = isDoc
    ? 15 * 1024 * 1024
    : 10 * 1024 * 1024;

  const maxSize = options.maxSize || defaultMaxSize;

  if (size > maxSize) {
    throw createError(
      `File size exceeds the limit of ${Math.round(
        maxSize / (1024 * 1024)
      )} MB.`
    );
  }

  // Organize files by folder and year-month.
  const now = new Date();

  const datePrefix = `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`;

  const uniqueId = crypto.randomUUID();

  const filename = `${Date.now()}-${uniqueId}.${rawExt}`;

  const relativePath = path.join(
    folder,
    datePrefix,
    filename
  );

  const destination = path.resolve(
    PUBLIC_UPLOAD_DIR,
    relativePath
  );

  // Ensure destination remains inside upload directory.
  if (!destination.startsWith(PUBLIC_UPLOAD_DIR + path.sep)) {
    throw createError("Invalid upload destination.");
  }

  try {
    await fs.mkdir(path.dirname(destination), {
      recursive: true,
    });

    const buffer = Buffer.from(await file.arrayBuffer());

    if (buffer.length !== size) {
      throw createError("Uploaded file size mismatch.");
    }

    console.log("UPLOAD DIRECTORY:", PUBLIC_UPLOAD_DIR);
console.log("DESTINATION:", destination);
console.log("CURRENT WORKING DIRECTORY:", process.cwd());

    await fs.writeFile(destination, buffer, {
      flag: "wx",
      mode: 0o644,
    });
    const savedFile = await fs.readFile(destination);

console.log("UPLOAD VERIFICATION:", {
  exists: savedFile.length > 0,
  size: savedFile.length,
  destination,
  cwd: process.cwd(),
});
  } catch (error) {
    if (error.statusCode) throw error;

    console.error("GoDaddy file write error:", error);

    throw createError(
      "Unable to save file on GoDaddy server.",
      500
    );
  }

  const publicPath = `${PUBLIC_UPLOAD_URL}/${relativePath
    .split(path.sep)
    .map(encodeURIComponent)
    .join("/")}`;

  return {
    url: publicPath,
    downloadUrl: publicPath,
    pathname: publicPath,
    filename: originalName,
    contentType: detectedType,
    size,
    uploadedAt: new Date().toISOString(),
  };
}

/**
 * Delete a file from GoDaddy local storage.
 * External URLs and Vercel Blob URLs are not deleted.
 */
export async function deleteFromBlob(url) {
  if (!url) return;

  const filePath = getSafeFilePath(url);

  if (!filePath) {
    return;
  }

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code === "ENOENT") return;

    console.error(
      "GoDaddy file deletion error:",
      error.message
    );

    throw createError(
      "Unable to delete file from GoDaddy storage.",
      500
    );
  }
}
