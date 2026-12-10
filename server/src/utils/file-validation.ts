import { readFile } from "node:fs/promises";
import { HttpError } from "./http-error.js";
const signatures: Record<string, (bytes: Buffer) => boolean> = {
  "image/jpeg": (bytes) =>
    bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  "image/png": (bytes) =>
    bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  "image/gif": (bytes) =>
    bytes.subarray(0, 6).toString("ascii") === "GIF87a" ||
    bytes.subarray(0, 6).toString("ascii") === "GIF89a",
  "image/webp": (bytes) =>
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP",
};
export const validateImageFile = async (
  file: { path: string; mimetype: string; size: number },
  maxBytes: number,
) => {
  const signature = signatures[file.mimetype];
  if (!signature) throw new HttpError(415, "Unsupported image type");
  if (file.size < 1 || file.size > maxBytes)
    throw new HttpError(413, "Image exceeds the upload size limit");
  const bytes = await readFile(file.path);
  if (!signature(bytes))
    throw new HttpError(415, "File content does not match its declared type");
};
