import "server-only";

import { createClient } from "@/lib/supabase/server";

export type CatalogBook = {
  id: string;
  title: string;
  author: string;
  category: string | null;
  is_active: boolean;
  book_copies: { id: string; copy_code: string; status: string }[];
};

export type CatalogResult = { books: CatalogBook[]; error: string | null };

export async function getCatalogBooks(includeInactive = false): Promise<CatalogResult> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("books")
      .select("id,title,author,category,is_active,book_copies(id,copy_code,status)")
      .order("title", { ascending: true });
    if (!includeInactive) query = query.eq("is_active", true);
    const { data, error } = await query;
    if (error) return { books: [], error: "The catalog could not be loaded. Please try again." };
    return { books: (data ?? []) as CatalogBook[], error: null };
  } catch {
    return { books: [], error: "The catalog could not be loaded. Please try again." };
  }
}

export function availableCopyCount(book: CatalogBook) {
  return book.book_copies.filter((copy) => copy.status === "available").length;
}
