import sharp from "sharp";

export const MAX_COVER_UPLOAD_BYTES = 2 * 1024 * 1024;
export const MAX_COVER_DIMENSION = 4000;
export const MAX_COVER_PIXELS = 16_000_000;

const COVER_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const COVER_FORMATS = new Set(["jpeg", "png", "webp"]);

export type CoverUploadResult =
  | { kind: "none" }
  | { kind: "error"; message: string }
  | { kind: "ready"; buffer: Buffer; contentType: "image/webp" };

/** Decode, validate, and normalize an uploaded cover without retaining metadata. */
export async function processCoverUpload(value: FormDataEntryValue | null): Promise<CoverUploadResult> {
  if (!(value instanceof File) || value.size === 0) return { kind: "none" };
  if (value.size > MAX_COVER_UPLOAD_BYTES) {
    return { kind: "error", message: "Cover images must be 2 MB or smaller." };
  }
  if (!COVER_MIME_TYPES.has(value.type)) {
    return { kind: "error", message: "Use a JPG, PNG, or WebP cover image." };
  }

  try {
    const input = Buffer.from(await value.arrayBuffer());
    const image = sharp(input, { failOn: "error" });
    const metadata = await image.metadata();
    if (!metadata.format || !COVER_FORMATS.has(metadata.format)) {
      return { kind: "error", message: "The uploaded file is not a supported image." };
    }
    if (!metadata.width || !metadata.height) {
      return { kind: "error", message: "The image dimensions could not be verified." };
    }
    if (metadata.width > MAX_COVER_DIMENSION || metadata.height > MAX_COVER_DIMENSION) {
      return { kind: "error", message: "Cover images must be 4000 pixels or smaller on each side." };
    }
    if (metadata.width * metadata.height > MAX_COVER_PIXELS) {
      return { kind: "error", message: "The cover image has too many pixels to process safely." };
    }
    const buffer = await image
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();
    if (buffer.length > MAX_COVER_UPLOAD_BYTES) {
      return { kind: "error", message: "The processed cover image is still larger than 2 MB." };
    }
    return { kind: "ready", buffer, contentType: "image/webp" };
  } catch {
    return { kind: "error", message: "The cover image is corrupted or could not be processed." };
  }
}
