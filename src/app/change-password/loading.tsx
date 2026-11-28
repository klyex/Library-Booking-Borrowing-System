export default function PasswordChangeLoading() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-6 px-5 py-10" aria-busy="true">
      <p role="status" className="text-sm text-slate-600">Checking account access…</p>
    </main>
  );
}
