"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";

export type CatalogActionState = { error?: string; success?: string };

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function parseBook(formData: FormData): { book?: { title: string; author: string; category: string | null }; error?: string } {
  const title = field(formData, "title");
  const author = field(formData, "author");
  const category = field(formData, "category");
  if (!title) return { error: "Please enter a title." };
  if (!author) return { error: "Please enter an author." };
  if (!category) return { error: "Please select or add a category." };
  if (category.length > 100) return { error: "Category must be 100 characters or fewer." };
  return { book: { title, author, category } };
}

async function canonicalCategory(supabase: Awaited<ReturnType<typeof staffClient>>, category: string | null) {
  if (!category) return { category: null as string | null };
  const { data, error } = await supabase.from("books").select("category").not("category", "is", null).limit(1000);
  if (error) return { error: "Categories could not be checked. Please try again." };
  const normalized = category.trim().toLocaleLowerCase();
  const existing = (data ?? []).map((row) => typeof row.category === "string" ? row.category.trim() : "").find((value) => value && value.toLocaleLowerCase() === normalized);
  return { category: existing ?? category.trim() };
}

async function staffClient() {
  await requireRole(["librarian", "administrator"]);
  return createClient();
}

function mutationError(message: string, code?: string): CatalogActionState {
  if (code === "23505") return { error: "That copy identifier is already in use." };
  if (code === "23503" || code === "23514") return { error: "This change is blocked because the record is in use or violates a data rule." };
  return { error: message };
}

function refreshCatalog() {
  revalidatePath("/student/catalog");
  revalidatePath("/librarian/inventory");
  revalidatePath("/librarian/physical-copies");
}

export async function createBookAction(_previous: CatalogActionState, formData: FormData): Promise<CatalogActionState> {
  const parsed = parseBook(formData);
  if (parsed.error || !parsed.book) return { error: parsed.error };
  const book = parsed.book;
  const supabase = await staffClient();
  const category = await canonicalCategory(supabase, book.category);
  if (category.error) return { error: category.error };
  const { error } = await supabase.from("books").insert({ ...book, category: category.category });
  if (error) return mutationError("The book could not be added. Check the fields and try again.", error.code);
  refreshCatalog();
  return { success: "Book added to the inventory." };
}

export async function updateBookAction(_previous: CatalogActionState, formData: FormData): Promise<CatalogActionState> {
  const id = field(formData, "id");
  const parsed = parseBook(formData);
  if (!id) return { error: "Book, title, and author are required." };
  if (parsed.error || !parsed.book) return { error: parsed.error };
  const book = parsed.book;
  const supabase = await staffClient();
  const category = await canonicalCategory(supabase, book.category);
  if (category.error) return { error: category.error };
  const { error } = await supabase.from("books").update({ ...book, category: category.category }).eq("id", id);
  if (error) return mutationError("The book could not be updated. Please try again.", error.code);
  refreshCatalog();
  return { success: "Book details updated." };
}

export async function archiveBookAction(_previous: CatalogActionState, formData: FormData): Promise<CatalogActionState> {
  const id = field(formData, "id");
  if (!id) return { error: "Choose a book to archive." };
  const supabase = await staffClient();
  const { error } = await supabase.from("books").update({ is_active: false }).eq("id", id);
  if (error) return mutationError("The book could not be archived. Please try again.", error.code);
  refreshCatalog();
  return { success: "Book archived. Its copy and transaction history remains stored." };
}

export async function deleteEmptyBookAction(_previous: CatalogActionState, formData: FormData): Promise<CatalogActionState> {
  const id = field(formData, "id");
  if (!id) return { error: "Choose a book to delete." };
  const supabase = await staffClient();
  const { data: copies, error: copiesError } = await supabase.from("book_copies").select("id").eq("book_id", id).limit(1);
  if (copiesError) return { error: "The book could not be checked before deletion." };
  if (copies?.length) return { error: "This book has physical copies. Remove only eligible copies first, or archive the book to preserve its history." };
  const { data, error } = await supabase.from("books").delete().eq("id", id).select("id");
  if (error) return mutationError("This book cannot be deleted because it is in use. Archive it to preserve history.", error.code);
  if (!data?.length) return { error: "The book was not found or you do not have permission to delete it." };
  refreshCatalog();
  return { success: "Empty book record deleted." };
}

export async function createCopyAction(_previous: CatalogActionState, formData: FormData): Promise<CatalogActionState> {
  const bookId = field(formData, "bookId");
  const copyCode = field(formData, "copyCode");
  if (!bookId || !copyCode) return { error: "Choose a book and enter a unique copy identifier." };
  const supabase = await staffClient();
  const { error } = await supabase.from("book_copies").insert({ book_id: bookId, copy_code: copyCode });
  if (error) return mutationError("The copy could not be added. Check the selected book and identifier.", error.code);
  refreshCatalog();
  return { success: "Physical copy added." };
}

export async function updateCopyCodeAction(_previous: CatalogActionState, formData: FormData): Promise<CatalogActionState> {
  const id = field(formData, "id");
  const copyCode = field(formData, "copyCode");
  if (!id || !copyCode) return { error: "Copy and identifier are required." };
  const supabase = await staffClient();
  const { error } = await supabase.from("book_copies").update({ copy_code: copyCode }).eq("id", id);
  if (error) return mutationError("The identifier could not be updated. Check for duplicates.", error.code);
  refreshCatalog();
  return { success: "Copy identifier updated." };
}

export async function setCopyUnavailableAction(_previous: CatalogActionState, formData: FormData): Promise<CatalogActionState> {
  const id = field(formData, "id");
  const unavailable = field(formData, "unavailable") === "true";
  if (!id) return { error: "Choose a copy." };
  const supabase = await staffClient();
  const { error } = await supabase.rpc("set_book_copy_unavailable", { p_copy_id: id, p_unavailable: unavailable });
  if (error) return mutationError("The copy status could not be changed. Only an available or unavailable copy can be changed here.", error.code);
  refreshCatalog();
  return { success: unavailable ? "Copy marked unavailable." : "Copy restored to available." };
}

export async function deleteCopyAction(_previous: CatalogActionState, formData: FormData): Promise<CatalogActionState> {
  const id = field(formData, "id");
  if (!id) return { error: "Choose a copy to delete." };
  const supabase = await staffClient();
  const { data, error } = await supabase.from("book_copies").delete().eq("id", id).select("id");
  if (error?.code === "23503") return { error: "This copy has reservation or borrowing history and cannot be deleted." };
  if (error) return mutationError("The copy could not be deleted. Please try again.", error.code);
  if (!data?.length) return { error: "The copy was not found or you do not have permission to delete it." };
  refreshCatalog();
  return { success: "Unreferenced copy deleted." };
}
