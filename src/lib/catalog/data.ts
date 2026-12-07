import "server-only";

import { signedCoverUrl } from "@/lib/catalog/covers";
import { createClient } from "@/lib/supabase/server";

export type CatalogBook = {
  id: string;
  title: string;
  author: string;
  category: string | null;
  description: string | null;
  cover_image_path: string | null;
  cover_url: string | null;
  is_active: boolean;
  book_copies: { id: string; copy_code: string; status: string }[];
};

export type CatalogResult = { books: CatalogBook[]; error: string | null };

function isCoverSchemaUnavailable(message: string | undefined) {
  return Boolean(message && /description|cover_image_path|column .* does not exist/i.test(message));
}

export async function getCatalogBooks(includeInactive = false): Promise<CatalogResult> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("books")
      .select("id,title,author,category,description,cover_image_path,is_active,book_copies(id,copy_code,status)")
      .order("title", { ascending: true });
    if (!includeInactive) query = query.eq("is_active", true);
    let { data, error } = await query;
    if (error && isCoverSchemaUnavailable(error.message)) {
      let legacyQuery = supabase
        .from("books")
        .select("id,title,author,category,is_active,book_copies(id,copy_code,status)")
        .order("title", { ascending: true });
      if (!includeInactive) legacyQuery = legacyQuery.eq("is_active", true);
      const legacy = await legacyQuery;
      data = (legacy.data ?? []).map((book) => ({ ...book, description: null, cover_image_path: null }));
      error = legacy.error;
    }
    if (error) return { books: [], error: "The catalog could not be loaded. Please try again." };
    const books = await Promise.all((data ?? []).map(async (book) => ({
      ...(book as Omit<CatalogBook, "cover_url">),
      cover_url: await signedCoverUrl(supabase, book.cover_image_path),
    })));
    return { books, error: null };
  } catch {
    return { books: [], error: "The catalog could not be loaded. Please try again." };
  }
}

export function availableCopyCount(book: CatalogBook) {
  return book.book_copies.filter((copy) => copy.status === "available").length;
}
