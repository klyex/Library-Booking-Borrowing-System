import Link from "next/link";
import type { AppRole } from "@/lib/auth/authorization";
import { DashboardShell } from "@/app/ui/dashboard-shell";
import { modulesForRole, roleLabel } from "@/app/ui/dashboard-navigation";
import { getStudentDashboardSummary, type StudentDashboardSummary } from "@/lib/student/data";
import { StudentIcon } from "@/app/ui/student-dashboard-shell";

const studentSummaryCards = [
  { key: "reservations", label: "Active reservations", href: "/student/reservations", icon: "reservations", description: "Requested or approved reservations", empty: "No active reservations", tone: "blue" },
  { key: "activeBorrowings", label: "Active borrowings", href: "/student/active-borrowings", icon: "active-borrowings", description: "Books currently on loan", empty: "No active loans", tone: "blue" },
  { key: "upcomingDueDates", label: "Upcoming due dates", href: "/student/due-dates", icon: "due-dates", description: "Active loans not yet overdue", empty: "No upcoming deadlines", tone: "gold" },
  { key: "overdueBooks", label: "Overdue books", href: "/student/due-dates", icon: "due-dates", description: "Active loans past their due date", empty: "No overdue books", tone: "rose" },
] as const;

function StudentSummaryCard({ card, summary }: { card: (typeof studentSummaryCards)[number]; summary: StudentDashboardSummary }) {
  const count = summary[card.key];
  const iconTone = card.tone === "rose" ? "bg-rose-50 text-rose-700" : card.tone === "gold" ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-library-blue";
  return <Link href={card.href} className="group flex min-h-32 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-library-blue hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue sm:p-5">
    <div className="flex items-start justify-between gap-3"><span className={`grid size-9 place-items-center rounded-xl ${iconTone}`}><StudentIcon slug={card.icon} /></span><span className="text-2xl font-bold tracking-tight text-library-navy sm:text-3xl">{count}</span></div>
    <h2 className="mt-4 text-sm font-bold text-slate-950 group-hover:text-library-blue">{card.label}</h2><p className="mt-1 text-xs leading-5 text-slate-500">{count === 0 ? card.empty : card.description}</p>
  </Link>;
}

async function StudentRoleLanding({ displayName, studentId }: { displayName: string | null; studentId: string }) {
  const { summary, error } = await getStudentDashboardSummary(studentId);
  const modules = modulesForRole("student");
  return <DashboardShell role="student" displayName={displayName}>
    <section className="relative overflow-hidden rounded-3xl bg-library-navy px-5 py-6 text-white shadow-sm sm:px-8 sm:py-7"><div aria-hidden="true" className="absolute -right-10 -top-16 size-52 rounded-full border-[18px] border-library-gold/15" /><div className="relative max-w-3xl"><p className="text-sm font-semibold text-blue-100">Your student library space</p><h1 className="mt-1 break-words text-2xl font-bold leading-tight tracking-tight sm:text-3xl">Welcome back{displayName ? `, ${displayName}` : ""}!</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">Search the collection, keep track of reservations, and review your borrowing activity in one place.</p><Link href="/student/catalog" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-library-gold px-5 text-sm font-bold text-library-navy shadow-sm hover:bg-library-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-gold">Browse catalog <span aria-hidden="true" className="ml-2">→</span></Link></div></section>
    <section className="mt-7" aria-labelledby="summary-heading"><div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-2"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Your activity</p><h2 id="summary-heading" className="mt-1 text-lg font-bold tracking-tight text-library-navy sm:text-xl">At a glance</h2></div><p className="text-xs text-slate-500">Counts use your current records.</p></div>{error ? <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{error}</p> : null}{summary ? <div className="grid grid-cols-1 gap-3 min-[375px]:grid-cols-2 xl:grid-cols-4">{studentSummaryCards.map((card) => <StudentSummaryCard key={card.key} card={card} summary={summary} />)}</div> : null}</section>
    <section className="mt-7" aria-labelledby="quick-access-heading"><div className="mb-3"><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Explore</p><h2 id="quick-access-heading" className="mt-1 text-lg font-bold tracking-tight text-library-navy sm:text-xl">Quick access</h2></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{modules.map((item) => <Link key={item.slug} href={item.href} className="group flex min-h-28 items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-library-blue hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-library-navy group-hover:bg-blue-50 group-hover:text-library-blue"><StudentIcon slug={item.slug} /></span><span><span className="block text-sm font-bold text-slate-950 group-hover:text-library-blue sm:text-base">{item.label}</span><span className="mt-1 block text-xs leading-5 text-slate-600 sm:text-sm">{item.slug === "library-assistant" ? "Ask about system use and approved library information when available." : item.description}</span></span></Link>)}</div></section>
    <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-labelledby="help-heading"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Need help?</p><h2 id="help-heading" className="mt-1 text-base font-bold text-library-navy sm:text-lg">Ask the Library AI Assistant</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">The assistant explains system usage and uses approved library information when available. It cannot access personal records or change transactions.</p></div><Link href="/student/library-assistant" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-library-blue px-5 text-sm font-bold text-white hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Open assistant <span aria-hidden="true" className="ml-2">→</span></Link></div></section>
  </DashboardShell>;
}

export async function RoleLanding({ role, displayName, studentId }: { role: AppRole; displayName: string | null; studentId?: string }) {
  if (role === "student" && studentId) return <StudentRoleLanding displayName={displayName} studentId={studentId} />;
  const modules = modulesForRole(role);
  const workspaceDescription = role === "librarian"
    ? "Manage books, reservations and circulation."
    : "Manage accounts, policies and reports.";
  return <DashboardShell role={role} displayName={displayName}>
    <header className="mb-6"><h1 className="text-2xl font-bold tracking-tight text-library-navy sm:text-3xl">{roleLabel[role]} dashboard</h1><p className="mt-1 text-sm text-slate-600">{workspaceDescription}</p></header>
    <section aria-labelledby="quick-access-heading"><div className="mb-3"><h2 id="quick-access-heading" className="text-lg font-bold tracking-tight text-library-navy sm:text-xl">Quick access</h2></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{modules.map((item) => <Link key={item.slug} href={item.href} className="group flex min-h-24 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-library-blue hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-library-blue group-hover:bg-library-blue group-hover:text-white"><StudentIcon slug={item.slug} /></span><span><span className="block text-sm font-bold text-slate-950 group-hover:text-library-blue sm:text-base">{item.label}</span><span className="mt-1 block text-xs leading-5 text-slate-600 sm:text-sm">{item.description}</span></span></Link>)}</div></section>
    <p className="mt-5 text-xs text-slate-500">Demonstration records are synthetic.</p>
  </DashboardShell>;
}
