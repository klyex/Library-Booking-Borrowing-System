import assert from "node:assert/strict";
import sharp from "sharp";
import { MAX_COVER_UPLOAD_BYTES, processCoverUpload } from "../src/lib/catalog/cover-validation.ts";

const imageFile = (buffer, name, type) => new File([buffer], name, { type });
const solid = async (format, options = {}) => sharp({
  create: { width: options.width ?? 120, height: options.height ?? 80, channels: 3, background: { r: 28, g: 78, b: 121 } },
}).withMetadata({ comment: "synthetic test metadata" }).toFormat(format).toBuffer();

for (const [format, mime] of [["jpeg", "image/jpeg"], ["png", "image/png"], ["webp", "image/webp"]]) {
  const result = await processCoverUpload(imageFile(await solid(format), `fixture.${format}`, mime));
  assert.equal(result.kind, "ready", `${format} should be accepted`);
  if (result.kind === "ready") {
    assert.equal((await sharp(result.buffer).metadata()).format, "webp", `${format} should normalize to WebP`);
    assert.equal((await sharp(result.buffer).metadata()).exif, undefined, "metadata should be removed");
  }
}

assert.equal((await processCoverUpload(imageFile(Buffer.from("not an image"), "renamed.jpg", "image/jpeg"))).kind, "error");
assert.equal((await processCoverUpload(imageFile(Buffer.from("<svg></svg>"), "vector.svg", "image/svg+xml"))).kind, "error");
assert.equal((await processCoverUpload(imageFile(Buffer.from("not a png"), "wrong-mime.png", "image/png"))).kind, "error");
assert.equal((await processCoverUpload(imageFile(Buffer.alloc(MAX_COVER_UPLOAD_BYTES + 1), "oversized.png", "image/png"))).kind, "error");
assert.equal((await processCoverUpload(imageFile(await solid("png", { width: 4001, height: 1 }), "too-wide.png", "image/png"))).kind, "error");
assert.equal((await processCoverUpload(null)).kind, "none");

console.log("PASS valid JPEG/PNG/WebP, normalization, metadata stripping, corruption, MIME, SVG, size, dimension and empty-file validation");
