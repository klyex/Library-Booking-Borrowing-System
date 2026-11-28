"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";

export type ReservationActionState = { error?: string; success?: string };

function value(formData: FormData, name: string) {
  const entry = formData.get(name);
  return typeof entry === "string" ? entry.trim() : "";
}

function databaseError(code?: string): ReservationActionState {
  if (code === "42501") return { error: "You are not allowed to change this reservation." };
  if (code === "23514") return { error: "This copy is no longer available, or this reservation cannot make that status change." };
  if (code === "23505") return { error: "A conflicting active reservation already exists." };
  if (code === "P0002") return { error: "The reservation or book could not be found." };
  return { error: "The reservation could not be updated. Please refresh and try again." };
}

function refreshReservations(includeCatalog = true) {
  if (includeCatalog) revalidatePath("/student/catalog");
  revalidatePath("/student/reservations");
  revalidatePath("/librarian/pending-reservations");
}

export async function requestReservationAction(_previous: ReservationActionState, formData: FormData): Promise<ReservationActionState> {
  await requireRole(["student"]);
  const bookId = value(formData, "bookId");
  if (!/^[0-9a-f-]{36}$/i.test(bookId)) return { error: "Choose a valid book from the catalog." };

  const supabase = await createClient();
  const { data: book, error: bookError } = await supabase.from("books").select("id").eq("id", bookId).eq("is_active", true).maybeSingle();
  if (bookError) return { error: "The catalog could not be checked. Please try again." };
  if (!book) return { error: "This book is no longer listed in the active catalog." };

  const { data: copies, error: copiesError } = await supabase.from("book_copies").select("id").eq("book_id", bookId).eq("status", "available").order("created_at", { ascending: true });
  if (copiesError) return { error: "Book availability could not be checked. Please try again." };
  if (!copies?.length) return { error: "No copies are currently available to request." };

  for (const copy of copies) {
    const { data: reservationId, error } = await supabase.rpc("request_book_reservation", { p_copy_id: copy.id });
    if (!error) {
      refreshReservations(false);
      redirect(`/student/catalog?reservation=${encodeURIComponent(reservationId)}`);
    }
    if (error.code !== "23514" && error.code !== "23505") return databaseError(error.code);
  }
  return { error: "The available copies were just claimed. Refresh the catalog and try again later." };
}

export async function cancelReservationAction(_previous: ReservationActionState, formData: FormData): Promise<ReservationActionState> {
  await requireRole(["student"]);
  const id = value(formData, "reservationId");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { error: "Choose a valid reservation." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_book_reservation", { p_reservation_id: id });
  if (error) return databaseError(error.code);
  refreshReservations();
  redirect(`/student/reservations?cancelled=${encodeURIComponent(id)}`);
}

export async function reviewReservationAction(_previous: ReservationActionState, formData: FormData): Promise<ReservationActionState> {
  await requireRole(["librarian", "administrator"]);
  const id = value(formData, "reservationId");
  const decision = value(formData, "decision");
  if (!/^[0-9a-f-]{36}$/i.test(id) || (decision !== "approved" && decision !== "declined")) {
    return { error: "Choose a pending reservation and a valid decision." };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("review_book_reservation", { p_reservation_id: id, p_decision: decision });
  if (error) return databaseError(error.code);
  refreshReservations();
  redirect(`/librarian/pending-reservations?decision=${decision}&reservation=${encodeURIComponent(id)}`);
}
