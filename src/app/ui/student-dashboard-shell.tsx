"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LibraryMark } from "@/app/ui/public-components";
import { LogoutButton } from "@/app/ui/logout-button";
import { modulesForRole, moduleForRole } from "@/app/ui/dashboard-navigation";

type StudentDashboardShellProps = {
  displayName: string | null;
  activeSlug?: string;
  children: ReactNode;
};

const icons: Record<string, ReactNode> = {
  overview: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
  catalog: <><path d="M5 5.5c2.8-.7 5.2-.2 7 1.4v11.6c-1.8-1.6-4.2-2.1-7-1.4v-11.6Zm14 0c-2.8-.7-5.2-.2-7 1.4v11.6c1.8-1.6 4.2-2.1 7-1.4v-11.6Z" /><path d="M8 9.5h2m-2 3h2m4-3h2m-2 3h2" /></>,
  reservations: <path d="M6 4.5h12A1.5 1.5 0 0 1 19.5 6v14L12 16l-7.5 4V6A1.5 1.5 0 0 1 6 4.5Z" />,
  "active-borrowings": <><path d="M5 6.5h14v13H5z" /><path d="M8 6.5V5h8v1.5M8 11h8m-8 3h5" /></>,
  "borrowing-history": <><path d="M5 6.5h14v13H5z" /><path d="M8 6.5V5h8v1.5M8 11h8m-8 3h5" /><path d="M8 17h3" /></>,
  "due-dates": <><rect x="4.5" y="5.5" width="15" height="14" rx="2" /><path d="M8 3.5v4m8-4v4M4.5 10h15m-11 4h2m2 0h2m-6 3h2" /></>,
  "library-assistant": <><path d="M12 3 13.7 8.3 19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
};

export function StudentIcon({ slug }: { slug: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0" aria-hidden="true">{icons[slug] ?? icons.overview}</svg>;
}

function StudentNavigation({ activeSlug, onNavigate }: { activeSlug?: string; onNavigate?: () => void }) {
  const modules = modulesForRole("student");
  const linkClass = (active: boolean) => `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-gold ${active ? "bg-library-blue text-white" : "text-blue-100 hover:bg-white/10 hover:text-white"}`;
  return <nav aria-label="Student navigation" className="grid gap-1">
    <Link href="/student" aria-current={!activeSlug ? "page" : undefined} onClick={onNavigate} className={linkClass(!activeSlug)}><StudentIcon slug="overview" /><span>Overview</span></Link>
    {modules.map((item) => <Link key={item.slug} href={item.href} aria-current={activeSlug === item.slug ? "page" : undefined} onClick={onNavigate} className={linkClass(activeSlug === item.slug)}><StudentIcon slug={item.slug} /><span>{item.label}</span></Link>)}
  </nav>;
}

function Initials({ displayName }: { displayName: string | null }) {
  return <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-bold text-library-navy">{displayName?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "S"}</span>;
}

export function StudentDashboardShell({ displayName, activeSlug, children }: StudentDashboardShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const pageTitle = activeSlug ? moduleForRole("student", activeSlug)?.label ?? "Student workspace" : "Overview";

  useEffect(() => {
    if (!drawerOpen) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  return <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
    <aside data-testid="student-desktop-sidebar" className="hidden w-64 shrink-0 bg-library-navy px-4 py-6 lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto">
      <LibraryMark light />
      <div className="mt-10"><StudentNavigation activeSlug={activeSlug} /></div>
    </aside>
    {drawerOpen ? <div className="fixed inset-0 z-40 lg:hidden" role="presentation">
      <button type="button" aria-label="Close student navigation" className="absolute inset-0 bg-library-navy/60" onClick={() => setDrawerOpen(false)} />
      <aside id="student-mobile-nav" data-testid="student-mobile-drawer" role="dialog" aria-modal="true" aria-label="Student navigation" className="relative flex h-full w-[min(19rem,88vw)] flex-col bg-library-navy px-4 py-5 shadow-2xl">
        <div className="flex items-center justify-between gap-3"><LibraryMark light /><button ref={closeButtonRef} type="button" aria-label="Close student navigation" onClick={() => setDrawerOpen(false)} className="grid size-11 shrink-0 place-items-center rounded-xl text-2xl text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-gold">×</button></div>
        <div className="mt-8"><StudentNavigation activeSlug={activeSlug} onNavigate={() => setDrawerOpen(false)} /></div>
      </aside>
    </div> : null}
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex min-h-[68px] max-w-[1440px] items-center justify-between gap-3 px-4 py-2 sm:min-h-[72px] sm:px-7 sm:py-0 lg:px-10">
          <div className="flex min-w-0 items-center gap-3"><button type="button" aria-expanded={drawerOpen} aria-controls="student-mobile-nav" aria-label="Open student navigation" onClick={() => setDrawerOpen(true)} className="grid size-11 shrink-0 place-items-center rounded-xl border border-slate-300 text-library-navy hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue lg:hidden"><span aria-hidden="true" className="text-xl">☰</span></button><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.16em] text-library-blue">Student workspace</p><p className="truncate text-sm font-semibold text-slate-800">{pageTitle}</p></div></div>
          <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3"><div className="hidden min-w-0 items-center gap-2 sm:flex sm:text-right"><Initials displayName={displayName} /><div className="min-w-0 max-w-64"><p data-testid="student-account-name" className="break-words text-sm font-semibold leading-5 text-slate-900">{displayName || "Student"}</p><p className="text-xs text-slate-500">Student</p></div></div><details className="group relative"><summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue"><span className="sm:hidden"><Initials displayName={displayName} /></span><span className="sr-only">Account menu for {displayName || "Student"}</span><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4 text-slate-500"><path d="m5 7.5 5 5 5-5" /></svg></summary><div className="absolute right-0 top-12 z-30 w-[min(16rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-4 shadow-xl"><p data-testid="student-account-dropdown-name" className="break-words text-sm font-semibold">{displayName || "Student"}</p><p className="mt-1 text-xs text-slate-500">Student account</p><div className="my-3 border-t border-slate-100" /><LogoutButton /></div></details></div>
        </div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 sm:py-10 lg:px-10">{children}</main>
    </div>
  </div>;
}
