"use client";

import { useRef, useState, type FormEvent } from "react";

type Reference = { title: string; version: number };
type SourceType = "system_usage_ai" | "system_usage_faq" | "official_policy_ai" | "official_policy_fallback" | "scope";
type Message = { id: string; role: "student" | "assistant"; text: string; references?: Reference[]; sourceType?: SourceType };

const suggestions = [
  "How do I reserve a book?",
  "How do I check a book out?",
  "Where can I find my due dates?",
];

export function LibraryAssistantChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const nextId = useRef(0);

  async function ask(value: string) {
    const clean = value.trim();
    if (!clean || busy) return;
    setBusy(true);
    setError("");
    setQuestion("");
    setMessages((current) => [...current, { id: `student-${nextId.current++}`, role: "student", text: clean }]);
    try {
      const response = await fetch("/api/library-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: clean }),
      });
      const result = await response.json() as { answer?: string; references?: Reference[]; sourceType?: SourceType; error?: string };
      if (!response.ok || !result.answer) throw new Error(result.error || "The assistant could not answer just now.");
      setMessages((current) => [...current, { id: `assistant-${nextId.current++}`, role: "assistant", text: result.answer!, references: result.references ?? [], sourceType: result.sourceType }]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The assistant could not answer just now.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(question);
  }

  return <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_17rem]">
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-800">Library AI assistant</p><h2 className="mt-1 text-lg font-bold">Ask a general library question</h2></div><button type="button" onClick={() => { setMessages([]); setError(""); }} disabled={busy || messages.length === 0} className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">Clear conversation</button></div><p className="mt-2 text-sm leading-6 text-slate-600">System-use answers explain the screens and steps available in this application; they are not library policies. Official library rules are answered only from approved policy information. This assistant cannot view your account or perform transactions. Ask library staff when information is missing.</p></div>
      <div aria-live="polite" aria-relevant="additions text" aria-label="Conversation" role="log" className="min-h-44 max-h-[28rem] space-y-4 overflow-y-auto p-5 sm:p-6">
        {messages.length === 0 ? <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm leading-6 text-slate-600"><p className="font-semibold text-slate-800">Start with a suggested question or type your own.</p><p className="mt-1">Do not include your student number, email, password, or private borrowing details.</p></div> : messages.map((message) => <article key={message.id} className={`max-w-[92%] rounded-xl p-4 text-sm leading-6 ${message.role === "student" ? "ml-auto bg-teal-800 text-white" : "border border-slate-200 bg-slate-50 text-slate-800"}`}><p className="mb-1 text-xs font-bold uppercase tracking-wide opacity-75">{message.role === "student" ? "You" : "AI assistant"}</p><p className="whitespace-pre-wrap">{message.text}</p>{message.role === "assistant" && message.sourceType === "system_usage_ai" ? <p className="mt-3 border-t border-slate-300/70 pt-2 text-xs font-semibold">AI-generated system-use guidance — not a library policy</p> : null}{message.role === "assistant" && message.sourceType === "system_usage_faq" ? <p className="mt-3 border-t border-slate-300/70 pt-2 text-xs font-semibold">Verified system-use FAQ — not a library policy</p> : null}{message.references?.length ? <div className="mt-3 border-t border-slate-300/70 pt-2 text-xs"><p className="font-semibold">Approved policy references</p><ul className="mt-1 list-disc pl-5">{message.references.map((ref) => <li key={`${ref.title}-${ref.version}`}>{ref.title}, version {ref.version}</li>)}</ul></div> : null}</article>)}
        {busy ? <p role="status" className="text-sm text-slate-600">Checking verified system steps and approved policy information…</p> : null}
      </div>
      {error ? <p role="alert" className="mx-5 mb-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900 sm:mx-6">{error}</p> : null}
      <form onSubmit={submit} className="border-t border-slate-100 p-4 sm:p-6"><label htmlFor="assistant-question" className="text-sm font-semibold text-slate-800">Your question</label><textarea id="assistant-question" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={600} rows={3} disabled={busy} placeholder="Ask about general library services…" className="mt-2 min-h-24 w-full resize-y rounded-xl border border-slate-300 p-3 text-sm leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:bg-slate-100" /><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-slate-500">{question.length}/600 characters</span><button type="submit" disabled={busy || question.trim().length < 3} className="min-h-11 rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">{busy ? "Sending…" : "Ask assistant"}</button></div></form>
    </div>
    <aside className="rounded-2xl border border-teal-100 bg-[#eef6f2] p-5"><h2 className="font-bold text-teal-950">Suggested questions</h2><ul className="mt-3 grid gap-2">{suggestions.map((suggestion) => <li key={suggestion}><button type="button" disabled={busy} onClick={() => void ask(suggestion)} className="w-full rounded-lg border border-teal-100 bg-white px-3 py-2.5 text-left text-sm text-teal-950 hover:border-teal-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50">{suggestion}</button></li>)}</ul><p className="mt-5 text-xs leading-5 text-teal-900">The assistant cannot reserve, approve, borrow, return, change due dates, or access personal student records. Answers may be incomplete; library staff remain the source for official guidance.</p></aside>
  </section>;
}
