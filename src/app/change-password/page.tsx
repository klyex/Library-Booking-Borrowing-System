import { connection } from "next/server";
import { requirePasswordReplacement } from "@/lib/auth/authorization";
import { PasswordChangeForm } from "@/app/ui/password-change-form";

export const instant = false;

export default async function ChangePasswordPage() {
  await connection();
  await requirePasswordReplacement();
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-6 px-5 py-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Replace your temporary password</h1>
        <p className="mt-2 text-slate-700">A librarian account must replace its temporary password before using protected pages.</p>
      </div>
      <PasswordChangeForm mode="temporary" />
    </main>
  );
}
