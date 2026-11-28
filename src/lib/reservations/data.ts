import "server-only";

import { createClient } from "@/lib/supabase/server";

export type ReservationRecord = {
  id: string;
  status: string;
  requested_at: string;
  reviewed_at: string | null;
  cancelled_at: string | null;
  users: { display_name: string | null } | null;
  book_copies: { copy_code: string; books: { title: string; author: string; is_active: boolean } | null } | null;
};

export async function getReservations(): Promise<{ reservations: ReservationRecord[]; error: string | null }> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("reservations")
      .select("id,status,requested_at,reviewed_at,cancelled_at,users!reservations_student_id_fkey(display_name),book_copies!reservations_copy_id_fkey(copy_code,books!book_copies_book_id_fkey(title,author,is_active))")
      .order("requested_at", { ascending: false });
    if (error) return { reservations: [], error: "Reservations could not be loaded. Please try again." };
    return { reservations: (data ?? []) as unknown as ReservationRecord[], error: null };
  } catch {
    return { reservations: [], error: "Reservations could not be loaded. Please try again." };
  }
}

export function formatReservationDate(value: string | null) {
  if (!value) return "Not recorded";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(value)) + " UTC";
}
