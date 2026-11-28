import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function getAdministratorSummary() {
  const supabase = await createClient();
  const today = new Date().toISOString();
  const results = await Promise.all([
    supabase.from("books").select("id", { count: "exact", head: true }),
    supabase.from("book_copies").select("id", { count: "exact", head: true }),
    supabase.from("book_copies").select("id", { count: "exact", head: true }).eq("status", "available"),
    supabase.from("users").select("id", { count: "exact", head: true }).eq("role", "student"),
    supabase.from("users").select("id", { count: "exact", head: true }).eq("role", "librarian"),
    supabase.from("users").select("id", { count: "exact", head: true }).eq("role", "administrator"),
    supabase.from("reservations").select("id", { count: "exact", head: true }).eq("status", "requested"),
    supabase.from("reservations").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("borrowings").select("id", { count: "exact", head: true }).is("returned_at", null),
    supabase.from("borrowings").select("id", { count: "exact", head: true }).not("returned_at", "is", null),
    supabase.from("borrowings").select("id", { count: "exact", head: true }).is("returned_at", null).lt("due_at", today),
  ]);
  const error = results.find((result) => result.error)?.error;
  if (error) return { data: null, error: "Dashboard totals could not be loaded. Please retry." };
  const values = results.map((result) => result.count ?? 0);
  return {
    data: {
      books: values[0], copies: values[1], availableCopies: values[2],
      students: values[3], librarians: values[4], administrators: values[5],
      pendingReservations: values[6], approvedReservations: values[7],
      activeBorrowings: values[8], returnedBorrowings: values[9], overdueBorrowings: values[10],
    },
    error: null,
  };
}

export async function getAdministratorUsers(query: string, role: string, status: string) {
  const supabase = await createClient();
  let request = supabase.from("users").select("id, role, display_name, account_status, created_at").order("created_at", { ascending: false }).limit(500);
  if (["student", "librarian", "administrator"].includes(role)) request = request.eq("role", role);
  if (["active", "suspended"].includes(status)) request = request.eq("account_status", status);
  const { data, error } = await request;
  if (error || !data) return { data: null, error: "User records could not be loaded." };

  const emailById = new Map<string, string>();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  let emailLookupAvailable = Boolean(url && secretKey);
  if (url && secretKey) {
    const admin = createSupabaseClient(url, secretKey, { auth: { autoRefreshToken: false, persistSession: false } });
    for (let page = 1; page <= 20; page += 1) {
      const { data: users, error: authError } = await admin.auth.admin.listUsers({ page, perPage: 100 });
      if (authError) { emailLookupAvailable = false; break; }
      for (const user of users.users) if (user.email) emailById.set(user.id, user.email);
      if (users.users.length < 100) break;
    }
  } else emailLookupAvailable = false;
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const users = data.map((profile) => ({ ...profile, email: emailById.get(profile.id) ?? "" }))
    .filter((profile) => !normalizedQuery || `${profile.display_name ?? ""} ${profile.email}`.toLocaleLowerCase().includes(normalizedQuery));
  return { data: users, error: null, emailLookupAvailable };
}

export async function getBorrowingReport(filters: { query: string; status: string; from: string; to: string }) {
  const supabase = await createClient();
  let request = supabase.from("borrowings")
    .select("id, copy_id, borrowed_at, due_at, returned_at")
    .order("borrowed_at", { ascending: false }).limit(500);
  if (filters.from) request = request.gte("borrowed_at", `${filters.from}T00:00:00.000Z`);
  if (filters.to) request = request.lt("borrowed_at", `${nextDay(filters.to)}T00:00:00.000Z`);
  if (filters.status === "active") request = request.is("returned_at", null);
  if (filters.status === "returned") request = request.not("returned_at", "is", null);
  if (filters.status === "overdue") request = request.is("returned_at", null).lt("due_at", new Date().toISOString());
  const { data, error } = await request;
  if (error || !data) return { data: null, error: "Borrowing report could not be loaded." };
  const copyIds = [...new Set(data.map((row) => row.copy_id))];
  const { data: copies, error: copyError } = copyIds.length
    ? await supabase.from("book_copies").select("id, copy_code, book_id").in("id", copyIds)
    : { data: [], error: null };
  if (copyError || !copies) return { data: null, error: "Borrowed copy details could not be loaded." };
  const bookIds = [...new Set(copies.map((copy) => copy.book_id))];
  const { data: books, error: bookError } = bookIds.length
    ? await supabase.from("books").select("id, title, author").in("id", bookIds)
    : { data: [], error: null };
  if (bookError || !books) return { data: null, error: "Book details could not be loaded." };
  const copyById = new Map(copies.map((copy) => [copy.id, copy]));
  const bookById = new Map(books.map((book) => [book.id, book]));
  const query = filters.query.trim().toLocaleLowerCase();
  const today = new Date().toISOString();
  const rows = data.map((row) => {
    const copy = copyById.get(row.copy_id);
    const book = copy ? bookById.get(copy.book_id) : null;
    return { ...row, books: { copy_code: copy?.copy_code ?? "Unknown copy", book: { title: book?.title ?? "Unknown title", author: book?.author ?? "" } }, overdue: !row.returned_at && row.due_at < today };
  })
    .filter((row) => !query || `${row.books.book.title} ${row.books.book.author} ${row.books.copy_code}`.toLocaleLowerCase().includes(query));
  return { data: rows, error: null };
}

function nextDay(date: string) {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  parsed.setUTCDate(parsed.getUTCDate() + 1);
  return parsed.toISOString().slice(0, 10);
}
