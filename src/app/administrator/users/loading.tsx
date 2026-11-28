export default function StaffAccountsLoading() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-5 py-10" aria-busy="true">
      <p role="status" className="text-sm text-slate-600">Checking administrator access…</p>
    </main>
  );
}
