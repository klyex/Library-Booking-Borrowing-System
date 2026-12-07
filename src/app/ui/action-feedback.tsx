"use client";

import { useEffect, useMemo, useState } from "react";

export type FeedbackState = {
  error?: string;
  success?: string;
  warning?: string;
  info?: string;
};

type ActionFeedbackProps = {
  state: FeedbackState;
  pending?: boolean;
  className?: string;
};

/** Shared feedback lifecycle: success/info expire, while errors and warnings remain until dismissed. */
export function ActionFeedback({ state, pending = false, className = "" }: ActionFeedbackProps) {
  const kind = state.error ? "error" : state.warning ? "warning" : state.info ? "info" : state.success ? "success" : null;
  const message = kind ? state[kind] : undefined;
  const messageKey = useMemo(() => `${kind ?? "none"}:${message ?? ""}`, [kind, message]);
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const visible = Boolean(message) && !pending && dismissedKey !== messageKey;

  useEffect(() => {
    if (!pending) return;
    const resetTimer = window.setTimeout(() => setDismissedKey(null), 0);
    return () => window.clearTimeout(resetTimer);
  }, [pending]);

  useEffect(() => {
    if (!visible || paused || pending || !message || (kind !== "success" && kind !== "info")) return;
    const timer = window.setTimeout(() => setDismissedKey(messageKey), 5000);
    return () => window.clearTimeout(timer);
  }, [visible, paused, pending, message, kind, messageKey]);

  if (!visible || !message || !kind) return null;
  const styles = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    info: "border-blue-200 bg-blue-50 text-blue-950",
    warning: "border-amber-200 bg-amber-50 text-amber-950",
    error: "border-rose-200 bg-rose-50 text-rose-900",
  }[kind];
  const icon = { success: "✓", info: "i", warning: "!", error: "!" }[kind];

  return <div
    role={kind === "error" ? "alert" : "status"}
    aria-live={kind === "error" ? "assertive" : "polite"}
    className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${styles} ${className}`}
    onMouseEnter={() => setPaused(true)}
    onMouseLeave={() => setPaused(false)}
    onFocus={() => setPaused(true)}
    onBlur={() => setPaused(false)}
  >
    <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-white/70 text-xs font-bold">{icon}</span>
    <p className="min-w-0 flex-1">{message}</p>
    <button type="button" aria-label="Dismiss message" onClick={() => setDismissedKey(messageKey)} className="grid size-7 shrink-0 place-items-center rounded-md text-base leading-none hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current">×</button>
  </div>;
}
