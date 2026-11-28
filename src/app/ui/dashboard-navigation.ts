import type { AppRole } from "@/lib/auth/authorization";

export type DashboardModule = {
  slug: string;
  label: string;
  description: string;
  href: string;
  available: boolean;
};

const navigation: Record<AppRole, DashboardModule[]> = {
  student: [
    { slug: "catalog", label: "Book catalog", description: "Search titles, authors, categories, and availability.", href: "/student/catalog", available: false },
    { slug: "reservations", label: "Book reservations", description: "Request books and follow each reservation.", href: "/student/reservations", available: false },
    { slug: "reservation-status", label: "Reservation status", description: "See updates to your requests.", href: "/student/reservation-status", available: false },
    { slug: "active-borrowings", label: "Active borrowings", description: "View current loans and due dates.", href: "/student/active-borrowings", available: false },
    { slug: "borrowing-history", label: "Borrowing history", description: "Review your previous borrowing and return records.", href: "/student/borrowing-history", available: false },
    { slug: "due-dates", label: "Due dates", description: "Check the due dates recorded for your loans.", href: "/student/due-dates", available: false },
    { slug: "library-assistant", label: "Library AI assistant", description: "Ask questions using librarian-approved information.", href: "/student/library-assistant", available: false },
  ],
  librarian: [
    { slug: "inventory", label: "Book inventory", description: "View and manage catalog records.", href: "/librarian/inventory", available: false },
    { slug: "physical-copies", label: "Physical book copies", description: "Track individual copies in the collection.", href: "/librarian/physical-copies", available: false },
    { slug: "pending-reservations", label: "Pending reservations", description: "Review student reservation requests.", href: "/librarian/pending-reservations", available: false },
    { slug: "borrowing-transactions", label: "Borrowing transactions", description: "Record approved book pickups.", href: "/librarian/borrowing-transactions", available: false },
    { slug: "return-transactions", label: "Return transactions", description: "Record returned books and preserve history.", href: "/librarian/return-transactions", available: false },
    { slug: "overdue-books", label: "Overdue books", description: "Review loans past their recorded due date.", href: "/librarian/overdue-books", available: false },
  ],
  administrator: [
    { slug: "users", label: "User and role management", description: "Manage staff accounts and roles.", href: "/administrator/users", available: true },
    { slug: "policies", label: "Library policies", description: "Manage librarian-approved policy information.", href: "/administrator/policies", available: false },
    { slug: "reports", label: "System reports", description: "View basic summaries from system records.", href: "/administrator/reports", available: false },
  ],
};

export const roleLabel: Record<AppRole, string> = {
  student: "Student",
  librarian: "Librarian",
  administrator: "Administrator",
};

export function modulesForRole(role: AppRole) {
  return navigation[role];
}

export function moduleForRole(role: AppRole, slug: string) {
  return navigation[role].find((item) => item.slug === slug) ?? null;
}
