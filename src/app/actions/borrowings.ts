"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/authorization";
import { createClient } from "@/lib/supabase/server";

export type BorrowingActionState = { error?: string; success?: string };
const uuidPattern = /^[0-9a-f-]{36}$/i;

function transactionError(code?: string): BorrowingActionState {
  if (code === "42501") return { error: "Librarian or administrator access is required." };
  if (code === "23514") return { error: "This pickup is no longer eligible, or the due date is invalid." };
  if (code === "23505") return { error: "A loan already exists for this reservation or physical copy." };
  if (code === "P0002") return { error: "The reservation or book copy could not be found." };
  return { error: "The transaction could not be completed. Refresh the page and try again." };
}

function revalidateTransactionViews() {
  for (const path of ["/librarian/borrowing-transactions", "/librarian/return-transactions", "/librarian/overdue-books", "/student/active-borrowings", "/student/borrowing-history", "/student/due-dates", "/student/reservations"]) revalidatePath(path);
}

export async function createBookLoanAction(_previous: BorrowingActionState, formData: FormData): Promise<BorrowingActionState> {
  await requireRole(["librarian", "administrator"]);
  const reservationId = String(formData.get("reservationId") ?? "").trim();
  const dueValue = String(formData.get("dueAt") ?? "").trim();
  const dueAt = new Date(dueValue);
  if (!uuidPattern.test(reservationId) || !dueValue || Number.isNaN(dueAt.getTime()) || dueAt.getTime() <= Date.now()) {
    return { error: "Select a valid future return deadline. No borrowing duration is preselected." };
  }

  const supabase = await createClient();
  const { data: reservation, error: reservationError } = await supabase
    .from("reservations")
    .select("id,status,student_id,copy_id")
    .eq("id", reservationId)
    .eq("status", "approved")
    .maybeSingle();
  if (reservationError) return { error: "The approved reservation could not be checked. Please refresh and try again." };
  if (!reservation) return { error: "Only an approved pickup reservation can be borrowed." };

  const { data: borrowingId, error } = await supabase.rpc("create_book_loan", {
    p_student_id: reservation.student_id,
    p_copy_id: reservation.copy_id,
    p_due_at: dueAt.toISOString(),
    p_reservation_id: reservation.id,
  });
  if (error) return transactionError(error.code);
  revalidateTransactionViews();
  redirect(`/librarian/borrowing-transactions?borrowed=${encodeURIComponent(borrowingId)}`);
}

export async function returnBookLoanAction(_previous: BorrowingActionState, formData: FormData): Promise<BorrowingActionState> {
  await requireRole(["librarian", "administrator"]);
  const borrowingId = String(formData.get("borrowingId") ?? "").trim();
  if (!uuidPattern.test(borrowingId)) return { error: "Choose a valid active borrowing record." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("return_book_loan", { p_borrowing_id: borrowingId });
  if (error) return transactionError(error.code);
  revalidateTransactionViews();
  redirect(`/librarian/return-transactions?returned=${encodeURIComponent(borrowingId)}`);
}
