import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { PublicFooter, PublicHeader, FeatureIcon } from "@/app/ui/public-components";
import { getAuthenticatedProfile, roleHome } from "@/lib/auth/authorization";

export const instant = false;

const features = [
  { kind: "search" as const, title: "Discover books", description: "Search and explore the catalog by title, author, category, and availability." },
  { kind: "bookmark" as const, title: "Online reservations", description: "Request an available copy and follow the status of your reservation." },
  { kind: "book" as const, title: "Borrowing management", description: "See your active borrowings, due dates, and completed borrowing history." },
  { kind: "spark" as const, title: "AI library assistant", description: "Get guidance on using Library Desk and answers from available library information." },
];

const steps = [
  { number: "01", title: "Create your student account", description: "Register as a student and sign in to Library Desk." },
  { number: "02", title: "Discover and reserve", description: "Search the catalog, check availability, and request a book copy." },
  { number: "03", title: "Pick up and keep track", description: "After approval, pick up the book at the library and follow your borrowing activity." },
];

export default async function Home() {
  await connection();
  const current = await getAuthenticatedProfile();
  if (current) redirect(roleHome(current.profile.role));

  return (
    <div className="flex min-h-screen flex-col bg-library-offwhite text-slate-900">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(37,99,235,0.08),_transparent_48%)]" aria-hidden="true" />
          <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 md:py-20 lg:grid-cols-[1fr_0.92fr] lg:gap-12 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-[0.15em] text-library-navy shadow-sm">
                <span className="size-2 rounded-full bg-library-gold" aria-hidden="true" />Library services, made simpler
              </p>
              <h1 className="mt-6 max-w-xl text-4xl font-bold leading-[1.1] tracking-tight text-library-navy sm:text-5xl lg:text-6xl">Discover. <span className="text-library-blue">Reserve.</span> Borrow.</h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">Your library, made more accessible. Discover books, reserve available copies, and manage your borrowing activities in one convenient platform.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/register" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-library-blue px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-library-navy motion-reduce:transform-none motion-reduce:transition-none">Get started <span aria-hidden="true">→</span></Link>
                <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-library-navy transition-colors hover:border-library-blue hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue motion-reduce:transition-none">Sign in</Link>
              </div>
              <p className="mt-4 text-sm text-slate-500">Student self-registration · Staff accounts are administrator-managed</p>
            </div>
            <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
              <div className="absolute -left-5 top-8 hidden h-32 w-32 rounded-full border-2 border-library-gold/40 sm:block" aria-hidden="true" />
              <div className="absolute -bottom-5 right-6 hidden h-24 w-24 rounded-full bg-blue-100 sm:block" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-3 shadow-[0_28px_80px_-36px_rgba(23,37,84,0.35)] sm:p-4">
                <Image src="/library-reading.svg" alt="A student reading beside a library bookshelf" width={720} height={500} priority className="h-auto w-full rounded-[1.5rem]" />
                <div className="absolute bottom-7 left-7 right-7 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 p-3 shadow-lg backdrop-blur-sm sm:bottom-9 sm:left-9 sm:right-9 sm:p-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700" aria-hidden="true"><FeatureIcon kind="book" /></span>
                  <span className="min-w-0"><span className="block font-semibold text-library-navy">Your next read is closer</span><span className="mt-0.5 block text-sm text-slate-600">Browse the catalog from one place.</span></span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-8 border-y border-slate-200 bg-white py-14 sm:py-18 lg:py-20">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-library-blue">Everything in one place</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-library-navy sm:text-4xl">Your library, within reach</h2>
              <p className="mt-4 text-base leading-7 text-slate-600">Simple tools help you move from finding a book to keeping track of it.</p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
              {features.map((feature) => (
                <article key={feature.title} className="group rounded-2xl border border-slate-200 bg-library-offwhite/70 p-5 transition-colors hover:border-blue-200 hover:bg-white sm:p-6 motion-reduce:transition-none">
                  <span className="grid size-12 place-items-center rounded-2xl bg-blue-100 text-library-blue transition-colors group-hover:bg-library-navy group-hover:text-white motion-reduce:transition-none"><FeatureIcon kind={feature.kind} /></span>
                  <h3 className="mt-5 text-lg font-bold text-library-navy">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-8 py-14 sm:py-18 lg:py-20">
          <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16 lg:px-8">
            <div className="max-w-lg">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-library-blue">A clear path to your next book</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-library-navy sm:text-4xl">How it works</h2>
              <p className="mt-4 text-base leading-7 text-slate-600">Start with your student account, then use the catalog and reservation tools to keep your reading plans organized.</p>
            </div>
            <ol className="grid gap-4 sm:grid-cols-3">
              {steps.map((step) => (
                <li key={step.number} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <span className="inline-flex rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-bold tracking-wider text-amber-800">{step.number}</span>
                  <h3 className="mt-5 text-base font-bold leading-6 text-library-navy">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 rounded-3xl bg-library-navy px-6 py-8 text-white sm:px-10 sm:py-10 md:flex-row md:items-center md:justify-between">
            <div><h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Ready to find your next read?</h2><p className="mt-2 text-sm leading-6 text-blue-100 sm:text-base">Create your student account and explore Library Desk.</p></div>
            <Link href="/register" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-bold text-library-navy transition-colors hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white motion-reduce:transition-none">Create a student account <span className="ml-2" aria-hidden="true">→</span></Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
