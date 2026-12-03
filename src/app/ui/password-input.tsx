"use client";

import { useState } from "react";

export function PasswordInput({
  id,
  label,
  autoComplete,
  minLength,
}: {
  id: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="grid min-w-0 gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-slate-800">{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-slate-400" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /><path d="M12 14v3" /></svg>
        </span>
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          required
          autoComplete={autoComplete}
          minLength={minLength}
          className="min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-12 text-base text-slate-950 shadow-sm outline-none transition focus:border-library-blue focus:ring-4 focus:ring-blue-100 motion-reduce:transition-none"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-1 right-1 grid min-h-10 min-w-10 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-library-navy focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-library-blue motion-reduce:transition-none"
        >
          {visible ? (
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.9 10.9 0 0 1 12 5c5.2 0 8.5 5.1 9 7-.2.7-.9 1.8-2 2.9M6.2 6.2C3.7 7.7 2.2 10.8 2 12c.3 1.1 3.6 7 10 7 1 0 2-.2 2.9-.5" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.3-7 10-7 10 7 10 7-3.3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="2.5" /></svg>
          )}
        </button>
      </div>
    </div>
  );
}
