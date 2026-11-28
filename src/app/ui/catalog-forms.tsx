"use client";

import { useActionState } from "react";
import {
  archiveBookAction,
  createBookAction,
  createCopyAction,
  deleteCopyAction,
  deleteEmptyBookAction,
  setCopyUnavailableAction,
  updateBookAction,
  updateCopyCodeAction,
  type CatalogActionState,
} from "@/app/actions/catalog";

const initialState: CatalogActionState = {};
const inputClass = "mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";
const buttonClass = "inline-flex min-h-10 items-center justify-center rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

function Feedback({ state }: { state: CatalogActionState }) {
  if (!state.error && !state.success) return null;
  return <p role={state.error ? "alert" : "status"} className={`mt-3 rounded-lg px-3 py-2 text-sm ${state.error ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}>{state.error ?? state.success}</p>;
}

export function BookForm({ book }: { book?: { id: string; title: string; author: string; category: string | null } }) {
  const action = book ? updateBookAction : createBookAction;
  const [state, formAction, pending] = useActionState(action, initialState);
  return <form action={formAction} className="grid gap-4 sm:grid-cols-2">
    {book ? <input type="hidden" name="id" value={book.id} /> : null}
    <label className="text-sm font-semibold text-slate-700">Title<input className={inputClass} name="title" required maxLength={200} defaultValue={book?.title ?? ""} /></label>
    <label className="text-sm font-semibold text-slate-700">Author<input className={inputClass} name="author" required maxLength={200} defaultValue={book?.author ?? ""} /></label>
    <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Category <span className="font-normal text-slate-500">(optional)</span><input className={inputClass} name="category" maxLength={100} defaultValue={book?.category ?? ""} /></label>
    <div className="sm:col-span-2"><button className={buttonClass} disabled={pending}>{pending ? "Saving…" : book ? "Save changes" : "Add book"}</button><Feedback state={state} /></div>
  </form>;
}

export function AddCopyForm({ books }: { books: { id: string; title: string; author: string }[] }) {
  const [state, formAction, pending] = useActionState(createCopyAction, initialState);
  return <form action={formAction} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
    <label className="text-sm font-semibold text-slate-700">Book<select className={inputClass} name="bookId" required defaultValue=""><option value="" disabled>Select a book</option>{books.map((book) => <option key={book.id} value={book.id}>{book.title} — {book.author}</option>)}</select></label>
    <label className="text-sm font-semibold text-slate-700">Accession / copy identifier<input className={inputClass} name="copyCode" required maxLength={120} autoComplete="off" /></label>
    <button className={buttonClass} disabled={pending || books.length === 0}>{pending ? "Adding…" : "Add copy"}</button><div className="sm:col-span-3"><Feedback state={state} /></div>
  </form>;
}

export function CopyCodeForm({ id, code }: { id: string; code: string }) {
  const [state, formAction, pending] = useActionState(updateCopyCodeAction, initialState);
  return <form action={formAction} className="flex flex-wrap items-end gap-2">
    <input type="hidden" name="id" value={id} />
    <label className="min-w-40 flex-1 text-xs font-semibold text-slate-600">Copy identifier<input className={inputClass} name="copyCode" required maxLength={120} defaultValue={code} /></label>
    <button className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50" disabled={pending}>{pending ? "Saving…" : "Save ID"}</button>
    <div className="basis-full"><Feedback state={state} /></div>
  </form>;
}

export function CopyStatusForm({ id, status }: { id: string; status: string }) {
  const [state, formAction, pending] = useActionState(setCopyUnavailableAction, initialState);
  if (status !== "available" && status !== "unavailable") return <p className="text-xs text-slate-500">Status is managed by the reservation and borrowing workflow.</p>;
  const unavailable = status === "available";
  return <form action={formAction} className="flex flex-wrap items-center gap-2">
    <input type="hidden" name="id" value={id} /><input type="hidden" name="unavailable" value={String(unavailable)} />
    <span className="text-xs text-slate-600">Status: <strong className="capitalize">{status.replaceAll("_", " ")}</strong></span>
    <button className="min-h-10 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50" disabled={pending}>{pending ? "Updating…" : unavailable ? "Mark unavailable" : "Restore availability"}</button>
    <div className="basis-full"><Feedback state={state} /></div>
  </form>;
}

export function DeleteCopyForm({ id, code }: { id: string; code: string }) {
  const [state, formAction, pending] = useActionState(deleteCopyAction, initialState);
  return <form action={formAction} onSubmit={(event) => { if (!window.confirm(`Delete copy ${code}? Historical records will prevent deletion.`)) event.preventDefault(); }}>
    <input type="hidden" name="id" value={id} /><button className="min-h-10 rounded-lg border border-rose-300 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-50" disabled={pending}>{pending ? "Deleting…" : "Delete copy"}</button><Feedback state={state} />
  </form>;
}

export function BookArchiveForm({ id, title }: { id: string; title: string }) {
  const [state, formAction, pending] = useActionState(archiveBookAction, initialState);
  return <form action={formAction} onSubmit={(event) => { if (!window.confirm(`Archive “${title}”? It will leave the student catalog and keep its records.`)) event.preventDefault(); }}>
    <input type="hidden" name="id" value={id} /><button className="min-h-10 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50" disabled={pending}>{pending ? "Archiving…" : "Archive book"}</button><Feedback state={state} />
  </form>;
}

export function DeleteEmptyBookForm({ id, title }: { id: string; title: string }) {
  const [state, formAction, pending] = useActionState(deleteEmptyBookAction, initialState);
  return <form action={formAction} onSubmit={(event) => { if (!window.confirm(`Permanently delete empty book “${title}”?`)) event.preventDefault(); }}>
    <input type="hidden" name="id" value={id} /><button className="min-h-10 rounded-lg border border-rose-300 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-50" disabled={pending}>{pending ? "Deleting…" : "Delete empty book"}</button><Feedback state={state} />
  </form>;
}
