export function DashboardLoading({ label }: { label: string }) {
  return <main className="min-h-screen bg-[#f6f8f7] px-4 py-8 sm:px-8" aria-busy="true">
    <p role="status" className="sr-only">Loading {label} workspace</p>
    <div aria-hidden="true" className="mx-auto grid max-w-5xl gap-5">
      <div className="h-12 w-48 rounded-lg bg-slate-200" />
      <div className="h-48 rounded-2xl bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((item) => <div key={item} className="h-36 rounded-xl bg-white shadow-sm" />)}</div>
    </div>
  </main>;
}
