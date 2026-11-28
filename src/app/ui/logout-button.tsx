import { logoutAction } from "@/app/actions/auth";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button className="min-h-10 rounded-md border border-slate-400 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-100">
        Sign out
      </button>
    </form>
  );
}
