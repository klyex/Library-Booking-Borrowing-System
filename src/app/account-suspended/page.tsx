import { LogoutButton } from "@/app/ui/logout-button";

export default function AccountSuspendedPage() {
  return <main className="grid min-h-screen place-items-center bg-[#f6f8f7] p-4"><section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"><p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-800">Account access paused</p><h1 className="mt-2 text-2xl font-bold text-slate-950">Contact an administrator</h1><p className="mt-3 text-sm leading-6 text-slate-600">This account is currently suspended and cannot access library records. An administrator can review its status. Existing borrowing and reservation history is preserved.</p><div className="mt-5"><LogoutButton /></div></section></main>;
}
