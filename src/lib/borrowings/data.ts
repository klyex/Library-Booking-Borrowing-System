import "server-only";

import { createClient } from "@/lib/supabase/server";

export type BorrowingRecord = {
  id: string;
  student_id: string;
  copy_id: string;
  reservation_id: string | null;
  borrowed_at: string;
  due_at: string;
  returned_at: string | null;
  users: { display_name: string | null } | null;
  book_copies: { copy_code: string; books: { title: string; author: string } | null } | null;
};

export type ApprovedPickupReservation = {
  id: string;
  requested_at: string;
  student_id: string;
  copy_id: string;
  users: { display_name: string | null } | null;
  book_copies: { copy_code: string; books: { title: string; author: string } | null } | null;
};

export type ApprovedPolicy = { id: string; title: string; content: string; version: number };

const transactionSelect = "id,student_id,copy_id,reservation_id,borrowed_at,due_at,returned_at,users!borrowings_student_id_fkey(display_name),book_copies!borrowings_copy_id_fkey(copy_code,books!book_copies_book_id_fkey(title,author))";

function friendlyError() {
  return "Borrowing records could not be loaded. Please refresh and try again.";
}

export async function getBorrowings(): Promise<{ borrowings: BorrowingRecord[]; error: string | null }> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("borrowings").select(transactionSelect).order("borrowed_at", { ascending: false });
    if (error) return { borrowings: [], error: friendlyError() };
    return { borrowings: (data ?? []) as unknown as BorrowingRecord[], error: null };
  } catch {
    return { borrowings: [], error: friendlyError() };
  }
}

export async function getApprovedPickupReservations(): Promise<{ reservations: ApprovedPickupReservation[]; error: string | null }> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("reservations")
      .select("id,requested_at,student_id,copy_id,users!reservations_student_id_fkey(display_name),book_copies!reservations_copy_id_fkey(copy_code,books!book_copies_book_id_fkey(title,author))")
      .eq("status", "approved")
      .order("requested_at", { ascending: true });
    if (error) return { reservations: [], error: "Approved pickup requests could not be loaded. Please refresh and try again." };
    return { reservations: (data ?? []) as unknown as ApprovedPickupReservation[], error: null };
  } catch {
    return { reservations: [], error: "Approved pickup requests could not be loaded. Please refresh and try again." };
  }
}

export async function getApprovedPolicies(): Promise<ApprovedPolicy[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("library_policies").select("id,title,content,version").eq("status", "approved").order("title");
    return error ? [] : (data ?? []) as ApprovedPolicy[];
  } catch {
    return [];
  }
}

export function isOverdue(dueAt: string, returnedAt: string | null, now = new Date()) {
  return returnedAt === null && new Date(dueAt).getTime() < now.getTime();
}

export function formatBorrowingDate(value: string | null) {
  if (!value) return "Not recorded";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(value)) + " UTC";
}
