import Link from "next/link";
import type { AppRole } from "@/lib/auth/authorization";
import { LogoutButton } from "@/app/ui/logout-button";

const roleNames: Record<AppRole, string> = {
  student: "Student",
  librarian: "Librarian",
  administrator: "Administrator",
};

export function RoleLanding({ role, displayName }: { role: AppRole; displayName: string | null }) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-5 py-10">
      <header className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-800">{roleNames[role]} workspace</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-950">Welcome{displayName ? `, ${displayName}` : ""}</h1>
        </div>
        <div className="flex items-center gap-4">
          {role === "administrator" ? <Link className="text-sm font-semibold text-blue-800 underline" href="/administrator/users">Staff accounts</Link> : null}
          <LogoutButton />
        </div>
      </header>
      <section className="rounded-lg border border-dashed border-slate-400 bg-slate-50 p-6">
        <h2 className="text-lg font-semibold text-slate-900">Protected placeholder</h2>
        <p className="mt-2 max-w-2xl text-slate-700">This page is available only to the {roleNames[role].toLowerCase()} role. Role-specific library features will be added in later approved phases.</p>
      </section>
    </main>
  );
}
