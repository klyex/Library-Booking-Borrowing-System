import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LibraryMark } from "@/app/ui/public-components";

export function AuthLayout({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-library-offwhite px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100svh-2.5rem)] w-full max-w-6xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_24px_80px_-40px_rgba(23,37,84,0.38)] sm:min-h-[calc(100svh-4rem)] lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="relative hidden min-h-full flex-col overflow-hidden bg-library-navy p-10 text-white lg:flex xl:p-12">
          <div className="absolute -right-20 -top-20 size-72 rounded-full border border-white/10" aria-hidden="true" />
          <div className="absolute -bottom-20 -left-20 size-72 rounded-full border border-white/10" aria-hidden="true" />
          <div className="relative z-10"><LibraryMark light /></div>
          <div className="relative z-10 my-auto py-12">
            <p className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-200"><span className="size-2 rounded-full bg-library-gold" aria-hidden="true" />A more connected library</p>
            <h2 className="max-w-md text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">Make room for your next great read.</h2>
            <p className="mt-5 max-w-md text-base leading-7 text-blue-100">Find books, follow your reservations, and keep your borrowing activity close at hand.</p>
            <Image src="/library-reading.svg" width={620} height={440} alt="Illustration of a student reading beside a library bookshelf" className="mt-10 h-auto w-full max-w-lg rounded-3xl border border-white/15 bg-white/5 p-3" priority />
          </div>
          <p className="relative z-10 text-xs text-blue-200">A simple way to use Library Desk.</p>
        </aside>

        <section className="flex min-w-0 flex-col p-4 sm:p-6 lg:p-8 xl:p-10">
          <div className="flex items-center justify-between gap-4 lg:justify-end">
            <div className="lg:hidden"><LibraryMark compact /></div>
            <Link href="/" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-library-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue motion-reduce:transition-none">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /><path d="M9 12h11" /></svg>
              Back to home
            </Link>
          </div>
          <div className="mx-auto my-auto w-full max-w-md py-5 sm:py-6 lg:py-4 xl:py-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-library-blue">{eyebrow}</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-library-navy sm:text-4xl">{title}</h1>
            <p className="mt-2 text-base leading-7 text-slate-600">{description}</p>
            <div className="mt-5">{children}</div>
          </div>
          <p className="text-center text-xs text-slate-500 lg:text-left">Library Book Reservation and Borrowing Management System</p>
        </section>
      </div>
    </main>
  );
}
