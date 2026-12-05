import Link from "next/link";

export function LibraryMark({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  const iconStyle = light ? "bg-white text-library-navy" : "bg-library-navy text-white";
  const nameStyle = light ? "text-white" : "text-library-navy";
  const subStyle = light ? "text-blue-200" : "text-slate-500";
  return (
    <Link href="/" aria-label="Library Desk home" className="inline-flex min-w-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-library-blue sm:gap-3">
      <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${iconStyle} shadow-sm`} aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none" className="size-7" aria-hidden="true">
          <path d="M6 7.5c4.2-.9 7.5-.3 10 1.7v16c-2.5-2-5.8-2.6-10-1.7v-16Zm20 0c-4.2-.9-7.5-.3-10 1.7v16c2.5-2 5.8-2.6 10-1.7v-16Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M8.8 11.4c2.1-.3 3.9 0 5.4.9m-5.4 2.6c2.1-.3 3.9 0 5.4.9m8.9-4.4c-2.1-.3-3.9 0-5.4.9m5.4 2.6c-2.1-.3-3.9 0-5.4.9" stroke="#D4A853" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </span>
      <span className="min-w-0">
        <span className={`block whitespace-nowrap text-base font-bold leading-tight tracking-tight sm:text-lg ${nameStyle}`}>Library Desk</span>
        {!compact ? <span className={`mt-0.5 block text-xs font-medium ${subStyle}`}>Book Reservation &amp; Borrowing</span> : null}
      </span>
    </Link>
  );
}

export function PublicHeader() {
  return (
    <header className="border-b border-slate-200/80 bg-white/90">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
        <LibraryMark compact />
        <nav aria-label="Main navigation" className="flex shrink-0 items-center gap-1 sm:gap-3">
          <Link href="/login" className="min-h-11 rounded-xl px-2 py-2.5 text-xs font-semibold text-library-navy transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue motion-reduce:transition-none sm:px-4 sm:text-sm">Sign in</Link>
          <Link href="/register" className="public-primary-button px-2 py-2.5 text-xs sm:px-5 sm:text-sm">Get started</Link>
        </nav>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="grid gap-2">
          <LibraryMark compact />
          <p className="max-w-xl text-sm leading-6 text-slate-600">Library Book Reservation and Borrowing Management System</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
          <Link href="/" className="rounded text-slate-600 underline-offset-4 hover:text-library-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Home</Link>
          <Link href="/login" className="rounded text-slate-600 underline-offset-4 hover:text-library-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Sign in</Link>
          <Link href="/register" className="rounded text-slate-600 underline-offset-4 hover:text-library-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Student registration</Link>
        </nav>
      </div>
    </footer>
  );
}

export function FeatureIcon({ kind }: { kind: "search" | "bookmark" | "book" | "spark" }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
    bookmark: <path d="M6.5 4.75h11a1.75 1.75 0 0 1 1.75 1.75v14L12 16l-7.25 4.5v-14A1.75 1.75 0 0 1 6.5 4.75Z" />,
    book: <><path d="M4.5 6.5c3.4-.8 6-.3 7.5 1.2v12c-1.5-1.5-4.1-2-7.5-1.2v-12Zm15 0c-3.4-.8-6-.3-7.5 1.2v12c1.5-1.5 4.1-2 7.5-1.2v-12Z" /><path d="M7 10h2.5m-2.5 3h2.5m5-3H17m-3 3h3" /></>,
    spark: <><path d="m12 3 1.65 5.35L19 10l-5.35 1.65L12 17l-1.65-5.35L5 10l5.35-1.65L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-6" aria-hidden="true">{paths[kind]}</svg>;
}
