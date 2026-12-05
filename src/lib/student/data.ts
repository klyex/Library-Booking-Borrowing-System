import "server-only";

import { createClient } from "@/lib/supabase/server";

export type StudentDashboardSummary = {
  reservations: number;
  activeBorrowings: number;
  upcomingDueDates: number;
  overdueBooks: number;
};

export async function getStudentDashboardSummary(studentId: string): Promise<{
  summary: StudentDashboardSummary | null;
  error: string | null;
}> {
  try {
    const supabase = await createClient();
    const [reservationsResult, borrowingsResult] = await Promise.all([
      supabase
        .from("reservations")
        .select("status")
        .eq("student_id", studentId),
      supabase
        .from("borrowings")
        .select("due_at,returned_at")
        .eq("student_id", studentId),
    ]);

    if (reservationsResult.error || borrowingsResult.error) {
      return {
        summary: null,
        error: "Your activity summary could not be loaded. Please try again.",
      };
    }

    const now = Date.now();
    const activeBorrowings = (borrowingsResult.data ?? []).filter((borrowing) => !borrowing.returned_at);
    const overdueBooks = activeBorrowings.filter((borrowing) => new Date(borrowing.due_at).getTime() < now).length;
    const upcomingDueDates = activeBorrowings.filter((borrowing) => new Date(borrowing.due_at).getTime() >= now).length;
    const activeReservationStatuses = new Set(["requested", "approved"]);

    return {
      summary: {
        reservations: (reservationsResult.data ?? []).filter((reservation) => activeReservationStatuses.has(reservation.status)).length,
        activeBorrowings: activeBorrowings.length,
        upcomingDueDates,
        overdueBooks,
      },
      error: null,
    };
  } catch {
    return {
      summary: null,
      error: "Your activity summary could not be loaded. Please try again.",
    };
  }
}
