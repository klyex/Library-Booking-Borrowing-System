import Link from "next/link";
import type { AppRole } from "@/lib/auth/authorization";
import { LogoutButton } from "@/app/ui/logout-button";
import { modulesForRole, roleLabel, type DashboardModule } from "@/app/ui/dashboard-navigation";
import { StudentDashboardShell } from "@/app/ui/student-dashboard-shell";

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700">
      <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-teal-800 text-sm font-bold tracking-wide text-white">LB</span>
      <span className="leading-tight"><span className="block text-sm font-bold text-slate-950">Library Desk</span><span className="block text-xs text-slate-500">Reservation and borrowing</span></span>
    </Link>
  );
}

function NavigationLinks({ role, activeSlug }: { role: AppRole; activeSlug?: string }) {
  const modules = modulesForRole(role);
  return (
    <nav aria-label={`${roleLabel[role]} navigation`} className="grid gap-1">
      <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
      <Link href={`/${role}`} aria-current={!activeSlug ? "page" : undefined} className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${!activeSlug ? "bg-teal-50 text-teal-900" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}>
        Overview
      </Link>
      {modules.map((item) => <NavigationLink key={item.slug} item={item} active={activeSlug === item.slug} />)}
    </nav>
  );
}

function NavigationLink({ item, active }: { item: DashboardModule; active: boolean }) {
  return <Link href={item.href} aria-current={active ? "page" : undefined} className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${active ? "bg-teal-50 font-semibold text-teal-900" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}>
    <span>{item.label}</span>{!item.available ? <span className="sr-only">(coming later)</span> : null}
  </Link>;
}

function Sidebar({ role, activeSlug }: { role: AppRole; activeSlug?: string }) {
  return <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-5 py-6 lg:block"><Brand /><div className="mt-10"><NavigationLinks role={role} activeSlug={activeSlug} /></div><p className="mt-10 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500">Prototype workspace<br />Features are released in reviewed phases.</p></aside>;
}

export function DashboardShell({ role, displayName, activeSlug, children }: { role: AppRole; displayName: string | null; activeSlug?: string; children: React.ReactNode }) {
  if (role === "student") {
    return <StudentDashboardShell displayName={displayName} activeSlug={activeSlug}>{children}</StudentDashboardShell>;
  }
  const initials = displayName?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || roleLabel[role][0];
  return <div className="min-h-screen bg-[#f6f8f7] text-slate-900 lg:flex">
    <Sidebar role={role} activeSlug={activeSlug} />
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex min-h-[76px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <div className="lg:hidden"><Brand /></div>
            <span className="hidden h-8 w-px bg-slate-200 lg:block" aria-hidden="true" />
            <p className="hidden truncate text-sm font-medium text-slate-600 sm:block">{roleLabel[role]} workspace</p>
          </div>
          <div className="flex items-center gap-3">
            <details className="relative lg:hidden">
              <summary className="flex min-h-10 cursor-pointer list-none items-center rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">Menu <span className="sr-only">for {roleLabel[role]}</span></summary>
              <div className="absolute right-0 top-12 z-20 w-[min(21rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-3 shadow-xl"><NavigationLinks role={role} activeSlug={activeSlug} /></div>
            </details>
            <details className="group relative">
              <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-full py-1 pl-1 pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
                <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-[#e1eeea] text-xs font-bold text-teal-900">{initials}</span>
                <span className="hidden max-w-36 text-left sm:block"><span className="block truncate text-xs font-semibold text-slate-800">{displayName || roleLabel[role]}</span><span className="block text-[11px] text-slate-500">{roleLabel[role]}</span></span>
                <span aria-hidden="true" className="text-slate-500">⌄</span>
              </summary>
              <div className="absolute right-0 top-12 z-20 w-56 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                <p className="truncate text-sm font-semibold">{displayName || roleLabel[role]}</p><p className="mt-1 text-xs text-slate-500">Signed in as {roleLabel[role].toLowerCase()}</p><div className="my-3 border-t border-slate-100" /><LogoutButton />
              </div>
            </details>
            <div className="hidden sm:block"><LogoutButton /></div>
          </div>
        </div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 sm:py-10 lg:px-10">
        <div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-800">{roleLabel[role]} dashboard</p><p className="mt-2 text-sm text-slate-500">A clear place to manage your library work.</p></div><span className="hidden rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 md:inline-flex">Development workspace</span></div>
        {children}
      </main>
    </div>
  </div>;
}
