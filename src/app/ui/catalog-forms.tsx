"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useActionState, useEffect, useRef, useState, type ChangeEvent, type InvalidEvent } from "react";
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
import { useConfirmSubmit } from "@/app/ui/confirmation-dialog";
import { CategoryCombobox } from "@/app/ui/category-combobox";
import { ActionFeedback } from "@/app/ui/action-feedback";

const initialState: CatalogActionState = {};
const inputClass = "mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue";
const buttonClass = "inline-flex min-h-10 items-center justify-center rounded-lg bg-library-blue px-4 text-sm font-semibold text-white hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue";
const titleRequiredMessage = "Please enter a title.";
const authorRequiredMessage = "Please enter an author.";
export const DESCRIPTION_MAX_LENGTH = 2000;

function requiredTextFieldProps(message: string) {
  const validate = (input: HTMLInputElement) => input.setCustomValidity(input.value.trim() ? "" : message);
  return {
    required: true,
    "aria-required": true,
    onChange: (event: ChangeEvent<HTMLInputElement>) => validate(event.currentTarget),
    onInvalid: (event: InvalidEvent<HTMLInputElement>) => validate(event.currentTarget),
  };
}

function Feedback({ state, pending = false }: { state: CatalogActionState; pending?: boolean }) {
  return <ActionFeedback state={state} pending={pending} />;
}

function CoverPreviewDialog({ imageUrl, title, onClose }: { imageUrl: string; title: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); onClose(); } };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);
  return createPortal(<div className="fixed inset-0 z-[70] grid place-items-center bg-library-navy/75 p-4" role="dialog" aria-modal="true" aria-label={`Full preview of ${title}`} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="relative flex max-h-[92vh] max-w-[min(36rem,95vw)] flex-col rounded-2xl bg-white p-3 shadow-2xl sm:p-4">
      <div className="relative grid min-h-0 min-w-0 place-items-center overflow-hidden rounded-xl bg-slate-100 p-2"><Image src={imageUrl} alt={`Full cover preview for ${title}`} width={800} height={1200} unoptimized className="max-h-[78vh] w-auto max-w-full object-contain" /></div>
      <button ref={closeRef} type="button" onClick={onClose} className="mt-3 min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Close preview</button>
    </div>
  </div>, document.body);
}

function CoverPicker({ bookTitle, coverUrl, existingCoverPath, resetToken = 0 }: { bookTitle: string; coverUrl?: string | null; existingCoverPath?: string | null; resetToken?: number }) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(coverUrl ?? null);
  const [coverAction, setCoverAction] = useState<"keep" | "replace" | "remove">("keep");
  const [selectedFileName, setSelectedFileName] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const resetTimer = window.setTimeout(() => {
      setPreviewUrl(coverUrl ?? null);
      setCoverAction("keep");
      setSelectedFileName("");
      setPreviewOpen(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }, 0);
    return () => window.clearTimeout(resetTimer);
  }, [coverUrl, resetToken]);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0] ?? null;
    if (file) {
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(file));
      setCoverAction("replace");
      setSelectedFileName(file.name);
    }
    else if (existingCoverPath) {
      setCoverAction("keep");
      setPreviewUrl(coverUrl ?? null);
      setSelectedFileName("");
    }
  }

  function removeCurrentCover() {
    setPreviewUrl(null);
    setCoverAction("remove");
  }

  function clearSelectedCover() {
    if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(coverUrl ?? null);
    setCoverAction("keep");
    setSelectedFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  const canPreview = Boolean(previewUrl && coverAction !== "remove");
  return <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
    <input type="hidden" name="coverAction" value={coverAction} />
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <div className="grid gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-600">Cover preview</p>
        <div className="relative grid h-36 w-24 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white text-center text-xs text-slate-500 sm:h-40 sm:w-[6.75rem]">
          {canPreview ? <Image src={previewUrl!} alt={`Cover preview for ${bookTitle}`} fill unoptimized sizes="108px" className="object-contain p-1" /> : <span className="px-2">No cover image</span>}
        </div>
        {canPreview ? <button type="button" onClick={() => setPreviewOpen(true)} className="min-h-10 rounded-lg border border-library-blue px-2 text-xs font-semibold text-library-blue hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">View full preview</button> : null}
      </div>
      <div className="min-w-0 flex-1">
        <label className="text-sm font-semibold text-slate-700">Cover image <span className="font-normal text-slate-500">(optional)</span><input ref={fileInputRef} className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-library-blue`} type="file" name="cover" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} /></label>
        <p className="mt-2 text-xs leading-5 text-slate-500">JPG, PNG, or WebP. Maximum 2 MB.</p>
        {selectedFileName ? <p className="mt-2 break-all text-xs font-medium text-slate-700">Selected: {selectedFileName}</p> : null}
        {coverAction === "replace" ? <button type="button" onClick={clearSelectedCover} className="mt-2 min-h-10 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">Clear selected cover</button> : null}
        {existingCoverPath && coverAction === "keep" ? <button type="button" onClick={removeCurrentCover} className="mt-2 min-h-10 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700">Remove current cover</button> : null}
        {coverAction === "remove" ? <p className="mt-2 text-xs font-semibold text-rose-800">The current cover will be removed when you save.</p> : null}
      </div>
    </div>
    {previewOpen && previewUrl ? <CoverPreviewDialog imageUrl={previewUrl} title={bookTitle} onClose={() => setPreviewOpen(false)} /> : null}
  </div>;
}

function DescriptionField({ defaultValue, id, resetToken = 0 }: { defaultValue: string; id: string; resetToken?: number }) {
  const [length, setLength] = useState(defaultValue.length);
  useEffect(() => {
    const resetTimer = window.setTimeout(() => setLength(defaultValue.length), 0);
    return () => window.clearTimeout(resetTimer);
  }, [defaultValue, resetToken]);
  return <label htmlFor={id} className="text-sm font-semibold text-slate-700 sm:col-span-2">Description <span className="font-normal text-slate-500">(optional)</span><textarea id={id} className={`${inputClass} min-h-28 resize-y py-3`} name="description" maxLength={DESCRIPTION_MAX_LENGTH} defaultValue={defaultValue} placeholder="Add a concise description for readers." aria-describedby={`${id}-count`} onChange={(event) => setLength(event.currentTarget.value.length)} /><span id={`${id}-count`} className="mt-1 block text-right text-xs font-normal text-slate-500" aria-live="polite">{length.toLocaleString()} / {DESCRIPTION_MAX_LENGTH.toLocaleString()} characters</span></label>;
}

export function BookForm({ book, categories = [] }: { book?: { id: string; title: string; author: string; category: string | null; description?: string | null; cover_image_path?: string | null; cover_url?: string | null }; categories?: string[] }) {
  const action = book ? updateBookAction : createBookAction;
  const [state, formAction, pending] = useActionState(action, initialState);
  const [resetToken, setResetToken] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!book && state.success) {
      const resetTimer = window.setTimeout(() => {
        formRef.current?.reset();
        setResetToken((token) => token + 1);
      }, 0);
      return () => window.clearTimeout(resetTimer);
    }
  }, [book, state.success]);
  return <form ref={formRef} action={formAction} className="grid gap-4 sm:grid-cols-2">
    {book ? <input type="hidden" name="id" value={book.id} /> : null}
    <label className="text-sm font-semibold text-slate-700">Title <span aria-hidden="true" className="text-rose-700">*</span><input className={inputClass} name="title" maxLength={200} defaultValue={book?.title ?? ""} {...requiredTextFieldProps(titleRequiredMessage)} /></label>
    <label className="text-sm font-semibold text-slate-700">Author <span aria-hidden="true" className="text-rose-700">*</span><input className={inputClass} name="author" maxLength={200} defaultValue={book?.author ?? ""} {...requiredTextFieldProps(authorRequiredMessage)} /></label>
    <label htmlFor={book ? `category-${book.id}` : "category-new"} className="text-sm font-semibold text-slate-700 sm:col-span-2">Category <span aria-hidden="true" className="text-rose-700">*</span><CategoryCombobox resetToken={resetToken} id={book ? `category-${book.id}` : "category-new"} name="category" value={book?.category} categories={categories} /></label>
    <DescriptionField resetToken={resetToken} defaultValue={book?.description ?? ""} id={book ? `description-${book.id}` : "description-new"} />
    <CoverPicker resetToken={resetToken} bookTitle={book?.title ?? "new book"} coverUrl={book?.cover_url} existingCoverPath={book?.cover_image_path} />
    <div className="sm:col-span-2"><button type="submit" className={buttonClass} disabled={pending}>{pending ? "Saving…" : book ? "Save changes" : "Add book"}</button><Feedback state={state} pending={pending} /></div>
  </form>;
}

export function AddCopyForm({ books }: { books: { id: string; title: string; author: string }[] }) {
  const [state, formAction, pending] = useActionState(createCopyAction, initialState);
  return <form action={formAction} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
    <label className="text-sm font-semibold text-slate-700">Book<select className={inputClass} name="bookId" required defaultValue=""><option value="" disabled>Select a book</option>{books.map((book) => <option key={book.id} value={book.id}>{book.title} — {book.author}</option>)}</select></label>
    <label className="text-sm font-semibold text-slate-700">Accession / copy identifier<input className={inputClass} name="copyCode" required maxLength={120} autoComplete="off" /></label>
    <button className={buttonClass} disabled={pending || books.length === 0}>{pending ? "Adding…" : "Add copy"}</button><div className="sm:col-span-3"><Feedback state={state} pending={pending} /></div>
  </form>;
}

export function CopyCodeForm({ id, code }: { id: string; code: string }) {
  const [state, formAction, pending] = useActionState(updateCopyCodeAction, initialState);
  return <form action={formAction} className="flex flex-wrap items-end gap-2">
    <input type="hidden" name="id" value={id} />
    <label className="min-w-40 flex-1 text-xs font-semibold text-slate-600">Copy identifier<input className={inputClass} name="copyCode" required maxLength={120} defaultValue={code} /></label>
    <button className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50" disabled={pending}>{pending ? "Saving…" : "Save ID"}</button>
    <div className="basis-full"><Feedback state={state} pending={pending} /></div>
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
    <div className="basis-full"><Feedback state={state} pending={pending} /></div>
  </form>;
}

export function DeleteCopyForm({ id, code }: { id: string; code: string }) {
  const [state, formAction, pending] = useActionState(deleteCopyAction, initialState);
  const confirmation = useConfirmSubmit();
  return <><form action={formAction} onSubmit={(event) => confirmation.request(event, { title: "Delete this copy?", description: `Delete copy ${code}? Historical records will prevent deletion when it is referenced.`, cancelLabel: "Keep copy", confirmLabel: "Delete copy", variant: "destructive", context: code })}>
    <input type="hidden" name="id" value={id} /><button className="min-h-10 rounded-lg border border-rose-300 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-50" disabled={pending}>{pending ? "Deleting…" : "Delete copy"}</button><Feedback state={state} pending={pending} />
  </form>{confirmation.dialog}</>;
}

export function BookArchiveForm({ id, title }: { id: string; title: string }) {
  const [state, formAction, pending] = useActionState(archiveBookAction, initialState);
  const confirmation = useConfirmSubmit();
  return <><form action={formAction} onSubmit={(event) => confirmation.request(event, { title: "Archive this book?", description: `Archive “${title}”. It will leave the student catalog while keeping its copies and history.`, cancelLabel: "Keep book", confirmLabel: "Archive book", variant: "caution", context: title })}>
    <input type="hidden" name="id" value={id} /><button className="min-h-10 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50" disabled={pending}>{pending ? "Archiving…" : "Archive book"}</button><Feedback state={state} pending={pending} />
  </form>{confirmation.dialog}</>;
}

export function DeleteEmptyBookForm({ id, title }: { id: string; title: string }) {
  const [state, formAction, pending] = useActionState(deleteEmptyBookAction, initialState);
  const confirmation = useConfirmSubmit();
  return <><form action={formAction} onSubmit={(event) => confirmation.request(event, { title: "Delete this empty book?", description: `Permanently delete empty book “${title}”? This cannot be undone.`, cancelLabel: "Keep book", confirmLabel: "Delete book", variant: "destructive", context: title })}>
    <input type="hidden" name="id" value={id} /><button className="min-h-10 rounded-lg border border-rose-300 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-50" disabled={pending}>{pending ? "Deleting…" : "Delete empty book"}</button><Feedback state={state} pending={pending} />
  </form>{confirmation.dialog}</>;
}
