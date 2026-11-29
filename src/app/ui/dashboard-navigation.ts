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
    { slug: "catalog", label: "Book catalog", description: "Search titles, authors, categories, and availability.", href: "/student/catalog", available: true },
    { slug: "reservations", label: "My reservations", description: "Request books and follow each reservation.", href: "/student/reservations", available: true },
    { slug: "active-borrowings", label: "Active borrowings", description: "View current loans and due dates.", href: "/student/active-borrowings", available: true },
    { slug: "borrowing-history", label: "Borrowing history", description: "Review your previous borrowing and return records.", href: "/student/borrowing-history", available: true },
    { slug: "due-dates", label: "Due dates", description: "Check the due dates recorded for your loans.", href: "/student/due-dates", available: true },
    { slug: "library-assistant", label: "Library AI assistant", description: "Ask general questions using officially approved policy information.", href: "/student/library-assistant", available: true },
  ],
  librarian: [
    { slug: "inventory", label: "Book inventory", description: "View and manage catalog records.", href: "/librarian/inventory", available: true },
    { slug: "physical-copies", label: "Physical book copies", description: "Track individual copies in the collection.", href: "/librarian/physical-copies", available: true },
    { slug: "pending-reservations", label: "Reservation requests", description: "Review student reservation requests.", href: "/librarian/pending-reservations", available: true },
    { slug: "borrowing-transactions", label: "Borrowing transactions", description: "Record approved book pickups.", href: "/librarian/borrowing-transactions", available: true },
    { slug: "return-transactions", label: "Return transactions", description: "Record returned books and preserve history.", href: "/librarian/return-transactions", available: true },
    { slug: "overdue-books", label: "Overdue books", description: "Review loans past their recorded due date.", href: "/librarian/overdue-books", available: true },
  ],
  administrator: [
    { slug: "users", label: "User and role management", description: "Manage staff accounts and roles.", href: "/administrator/users", available: true },
    { slug: "policies", label: "Library policies", description: "Manage versioned policy drafts and approved information.", href: "/administrator/policies", available: true },
    { slug: "reports", label: "System reports", description: "View current summaries from system records.", href: "/administrator/reports", available: true },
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
