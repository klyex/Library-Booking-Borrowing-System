"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/authorization";
import { coverObjectPath, processCoverUpload, removeCover, uploadCover } from "@/lib/catalog/covers";
import { createClient } from "@/lib/supabase/server";

export type CatalogActionState = { error?: string; success?: string };

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

type BookInput = { title: string; author: string; category: string; description: string | null };

function parseBook(formData: FormData): { book?: BookInput; error?: string } {
  const title = field(formData, "title");
  const author = field(formData, "author");
  const category = field(formData, "category");
  const description = field(formData, "description");
  if (!title) return { error: "Please enter a title." };
  if (!author) return { error: "Please enter an author." };
  if (!category) return { error: "Please select or add a category." };
  if (description.length > 2000) return { error: "Description must be 2,000 characters or fewer." };
  if (category.length > 100) return { error: "Category must be 100 characters or fewer." };
  return { book: { title, author, category, description: description || null } };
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

function coverAction(formData: FormData) {
  const value = field(formData, "coverAction");
  return value === "replace" || value === "remove" ? value : "keep";
}

async function hasCoverColumns(supabase: Awaited<ReturnType<typeof staffClient>>) {
  const { error } = await supabase.from("books").select("description,cover_image_path").limit(1);
  return !error;
}

async function prepareCover(formData: FormData, bookId: string) {
  const result = await processCoverUpload(formData.get("cover"));
  if (result.kind === "error") return result;
  if (result.kind === "none") return result;
  const path = coverObjectPath(bookId);
  await staffClient();
  const error = await uploadCover(path, result.buffer);
  if (error) return { kind: "error" as const, message: "The cover image could not be uploaded. Check that private Storage is configured, then try again." };
  return { kind: "ready" as const, path };
}

export async function createBookAction(_previous: CatalogActionState, formData: FormData): Promise<CatalogActionState> {
  const parsed = parseBook(formData);
  if (parsed.error || !parsed.book) return { error: parsed.error };
  const book = parsed.book;
  const supabase = await staffClient();
  const category = await canonicalCategory(supabase, book.category);
  if (category.error) return { error: category.error };
  const optionalFieldsAvailable = await hasCoverColumns(supabase);
  const coverValue = formData.get("cover");
  if (!optionalFieldsAvailable && (Boolean(book.description) || (coverValue instanceof File && coverValue.size > 0))) {
    return { error: "Book descriptions and cover images are not enabled until the reviewed database migration is applied." };
  }
  const insertValues = optionalFieldsAvailable ? { ...book, category: category.category } : { title: book.title, author: book.author, category: category.category };
  const { data: created, error } = await supabase.from("books").insert(insertValues).select("id").single();
  if (error || !created) return mutationError("The book could not be added. Check the fields and try again.", error?.code);
  if (!optionalFieldsAvailable) {
    refreshCatalog();
    return { success: "Book added to the inventory." };
  }
  const cover = await prepareCover(formData, created.id);
  if (cover.kind === "error") {
    await supabase.from("books").delete().eq("id", created.id);
    return { error: cover.message };
  }
  if (cover.kind === "ready") {
    const { error: coverUpdateError } = await supabase.from("books").update({ cover_image_path: cover.path }).eq("id", created.id);
    if (coverUpdateError) {
      await removeCover(cover.path);
      await supabase.from("books").delete().eq("id", created.id);
      return { error: "The book was not saved because its cover could not be linked." };
    }
  }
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
  const { data: existing, error: existingError } = await supabase.from("books").select("cover_image_path").eq("id", id).maybeSingle();
  const optionalFieldsAvailable = !existingError;
  if (!existing && !optionalFieldsAvailable) {
    const { data: legacyExisting, error: legacyError } = await supabase.from("books").select("id").eq("id", id).maybeSingle();
    if (legacyError || !legacyExisting) return { error: "The book was not found or you do not have permission to edit it." };
  } else if (existingError || !existing) return { error: "The book was not found or you do not have permission to edit it." };
  const category = await canonicalCategory(supabase, book.category);
  if (category.error) return { error: category.error };
  const action = coverAction(formData);
  const coverValue = formData.get("cover");
  if (!optionalFieldsAvailable && (Boolean(book.description) || action !== "keep" || (coverValue instanceof File && coverValue.size > 0))) {
    return { error: "Book descriptions and cover images are not enabled until the reviewed database migration is applied." };
  }
  if (!optionalFieldsAvailable) {
    const { error: legacyError } = await supabase.from("books").update({ title: book.title, author: book.author, category: category.category }).eq("id", id);
    if (legacyError) return mutationError("The book could not be updated. Please try again.", legacyError.code);
    refreshCatalog();
    return { success: "Book details updated." };
  }
  if (!existing) return { error: "The book was not found or you do not have permission to edit it." };
  const existingCoverPath = existing.cover_image_path as string | null;
  let nextCoverPath = existingCoverPath;
  let uploadedPath: string | null = null;
  if (action === "replace") {
    const cover = await prepareCover(formData, id);
    if (cover.kind === "error") return { error: cover.message };
    if (cover.kind === "ready") {
      nextCoverPath = cover.path;
      uploadedPath = cover.path;
    } else {
      return { error: "Choose a cover image before replacing the current cover." };
    }
  } else if (action === "remove") {
    nextCoverPath = null;
  }
  let updateQuery = supabase.from("books").update({ ...book, category: category.category, cover_image_path: nextCoverPath }).eq("id", id);
  updateQuery = existingCoverPath ? updateQuery.eq("cover_image_path", existingCoverPath) : updateQuery.is("cover_image_path", null);
  const { data: updated, error } = await updateQuery.select("id");
  if (error || !updated?.length) {
    if (uploadedPath) await removeCover(uploadedPath);
    return { error: error ? mutationError("The book could not be updated. Please try again.", error.code).error : "The book changed while you were editing it. Reload the page and try again." };
  }
  if (existingCoverPath && existingCoverPath !== nextCoverPath) {
    await removeCover(existingCoverPath);
  }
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
  const { data: existing, error: existingError } = await supabase.from("books").select("cover_image_path").eq("id", id).maybeSingle();
  let existingCoverPath: string | null = null;
  if (existingError) {
    const { data: legacyExisting, error: legacyError } = await supabase.from("books").select("id").eq("id", id).maybeSingle();
    if (legacyError || !legacyExisting) return { error: "The book was not found or you do not have permission to delete it." };
  } else if (!existing) return { error: "The book was not found or you do not have permission to delete it." };
  else existingCoverPath = existing.cover_image_path as string | null;
  const { data: copies, error: copiesError } = await supabase.from("book_copies").select("id").eq("book_id", id).limit(1);
  if (copiesError) return { error: "The book could not be checked before deletion." };
  if (copies?.length) return { error: "This book has physical copies. Remove only eligible copies first, or archive the book to preserve its history." };
  const { data, error } = await supabase.from("books").delete().eq("id", id).select("id");
  if (error) return mutationError("This book cannot be deleted because it is in use. Archive it to preserve history.", error.code);
  if (!data?.length) return { error: "The book was not found or you do not have permission to delete it." };
  if (existingCoverPath) await removeCover(existingCoverPath);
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
