"use client";

import { createPortal } from "react-dom";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";

export type ConfirmationVariant = "primary" | "destructive" | "caution";

export type ConfirmationSpec = {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  variant?: ConfirmationVariant;
  context?: ReactNode;
};

const variantStyles: Record<ConfirmationVariant, { icon: string; iconClass: string; confirmClass: string }> = {
  primary: { icon: "?", iconClass: "bg-blue-100 text-library-blue", confirmClass: "bg-library-blue text-white hover:bg-library-blue-hover focus-visible:outline-library-blue" },
  destructive: { icon: "!", iconClass: "bg-rose-100 text-rose-800", confirmClass: "bg-rose-700 text-white hover:bg-rose-800 focus-visible:outline-rose-700" },
  caution: { icon: "!", iconClass: "bg-amber-100 text-amber-900", confirmClass: "bg-amber-600 text-white hover:bg-amber-700 focus-visible:outline-amber-600" },
};

export function ConfirmationDialog({ spec, onConfirm, onCancel }: { spec: ConfirmationSpec | null; onConfirm: () => void; onCancel: () => void }) {
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!spec) return;
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => (spec.variant === "destructive" ? cancelRef.current : confirmRef.current)?.focus(), 0);
    return () => {
      document.body.style.overflow = previousOverflow;
      restoreRef.current?.focus();
      restoreRef.current = null;
    };
  }, [spec]);

  useEffect(() => {
    if (!spec) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancel();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onCancel, spec]);

  if (!mounted || !spec) return null;
  const variant = variantStyles[spec.variant ?? "primary"];
  return createPortal(
    <div data-confirmation-dialog="true" className="fixed inset-0 z-[100] grid place-items-center bg-library-navy/60 px-4 py-6" aria-hidden="false">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={descriptionId} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-start gap-3"><span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-full text-lg font-black ${variant.iconClass}`}>{variant.icon}</span><div className="min-w-0"><h2 id={titleId} className="text-lg font-bold text-library-navy">{spec.title}</h2><p id={descriptionId} className="mt-2 text-sm leading-6 text-slate-600">{spec.description}</p></div></div>
        {spec.context ? <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{spec.context}</div> : null}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button ref={cancelRef} type="button" onClick={onCancel} className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue">{spec.cancelLabel}</button><button ref={confirmRef} type="button" onClick={onConfirm} className={`min-h-11 rounded-xl px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 ${variant.confirmClass}`}>{spec.confirmLabel}</button></div>
      </div>
    </div>,
    document.body,
  );
}

export function useConfirmSubmit() {
  const [spec, setSpec] = useState<ConfirmationSpec | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const submitterRef = useRef<HTMLButtonElement | null>(null);
  const bypassRef = useRef(false);

  function request(event: FormEvent<HTMLFormElement>, next: ConfirmationSpec | ((submitter: HTMLButtonElement | null) => ConfirmationSpec)) {
    if (bypassRef.current) {
      bypassRef.current = false;
      return;
    }
    event.preventDefault();
    formRef.current = event.currentTarget;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    submitterRef.current = submitter instanceof HTMLButtonElement ? submitter as HTMLButtonElement : null;
    setSpec(typeof next === "function" ? next(submitterRef.current) : next);
  }

  function confirm() {
    const form = formRef.current;
    const submitter = submitterRef.current;
    setSpec(null);
    if (!form) return;
    bypassRef.current = true;
    window.setTimeout(() => form.requestSubmit(submitter ?? undefined), 0);
  }

  function cancel() {
    setSpec(null);
    formRef.current = null;
    submitterRef.current = null;
  }

  return { request, dialog: <ConfirmationDialog spec={spec} onConfirm={confirm} onCancel={cancel} /> };
}
