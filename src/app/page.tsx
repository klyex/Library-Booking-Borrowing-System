import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedProfile, roleHome } from "@/lib/auth/authorization";

export const instant = false;

export default async function Home() {
  await connection();
  const current = await getAuthenticatedProfile();
  if (current) redirect(roleHome(current.profile.role));

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-8 px-5 py-16">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-800">Library services</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Book reservation and borrowing management</h1>
        <p className="mt-4 text-lg leading-7 text-slate-700">Sign in to continue. Students can create their own student account; librarian and administrator accounts are managed by an administrator.</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-md bg-blue-800 px-5 font-semibold text-white hover:bg-blue-900">Sign in</Link>
        <Link href="/register" className="inline-flex min-h-12 items-center justify-center rounded-md border border-blue-800 px-5 font-semibold text-blue-900 hover:bg-blue-50">Create student account</Link>
      </div>
    </main>
  );
}
