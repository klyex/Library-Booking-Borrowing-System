import "server-only";

import { randomUUID } from "node:crypto";
import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
export { MAX_COVER_DIMENSION, MAX_COVER_PIXELS, MAX_COVER_UPLOAD_BYTES, processCoverUpload } from "@/lib/catalog/cover-validation";

export const BOOK_COVERS_BUCKET = "book-covers";
export const BOOK_COVER_URL_TTL_SECONDS = 300;

export type { CoverUploadResult } from "@/lib/catalog/cover-validation";

type CoverStorageError = { message: string };

export function coverObjectPath(bookId: string) {
  return `${bookId}/${randomUUID()}.webp`;
}

function createStorageAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) throw new Error("Supabase server storage credentials are not configured.");
  return createSupabaseClient(url, secretKey, { auth: { autoRefreshToken: false, persistSession: false } });
}

export async function uploadCover(path: string, buffer: Buffer): Promise<CoverStorageError | null> {
  try {
    const supabase = createStorageAdminClient();
    const { error } = await supabase.storage.from(BOOK_COVERS_BUCKET).upload(path, buffer, {
      contentType: "image/webp",
      cacheControl: "3600",
      upsert: false,
    });
    return error;
  } catch {
    return { message: "Server storage credentials are not configured." };
  }
}

export async function removeCover(path: string | null | undefined): Promise<CoverStorageError | null> {
  if (!path) return null;
  try {
    const supabase = createStorageAdminClient();
    const { error } = await supabase.storage.from(BOOK_COVERS_BUCKET).remove([path]);
    return error;
  } catch {
    return { message: "Server storage credentials are not configured." };
  }
}

export async function signedCoverUrl(supabase: SupabaseClient, path: string | null | undefined) {
  if (!path) return null;
  const { data, error } = await supabase.storage
    .from(BOOK_COVERS_BUCKET)
    .createSignedUrl(path, BOOK_COVER_URL_TTL_SECONDS);
  return error ? null : data.signedUrl;
}
