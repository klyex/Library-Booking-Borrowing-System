"use client";

import { useActionState } from "react";
import { approvePolicyAction, classifyPolicyAction, retirePolicyAction, savePolicyAction, setUserRoleAction, setUserStatusAction, type AdminActionState } from "@/app/actions/administrator";
import { useConfirmSubmit } from "@/app/ui/confirmation-dialog";
import { ActionFeedback } from "@/app/ui/action-feedback";

const initial: AdminActionState = {};
const input = "min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue";
const button = "min-h-10 rounded-lg bg-library-blue px-3 text-sm font-semibold text-white hover:bg-library-blue-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-library-blue disabled:opacity-60";
function Feedback({ state, pending = false }: { state: AdminActionState; pending?: boolean }) { return <ActionFeedback state={state} pending={pending} />; }

export function UserRoleForm({ id, role, isSelf, idSuffix = "default" }: { id: string; role: string; isSelf: boolean; idSuffix?: string }) {
  const [state, action, pending] = useActionState(setUserRoleAction, initial);
  const confirmation = useConfirmSubmit();
  return <><form action={action} onSubmit={(event) => confirmation.request(event, () => { const selected = (event.currentTarget.elements.namedItem("role") as HTMLSelectElement).value; return { title: "Change account role?", description: `Change this account's role to ${selected}. Privileged roles grant access to protected workspace actions.`, cancelLabel: "Keep current role", confirmLabel: "Save role", variant: selected === "administrator" ? "caution" : "primary" }; })} className="flex flex-wrap items-center gap-2"><input type="hidden" name="id" value={id} /><select id={`role-${id}-${idSuffix}`} aria-label="Role" name="role" defaultValue={role} className={input} disabled={isSelf}><option value="student">Student</option><option value="librarian">Librarian</option><option value="administrator">Administrator</option></select><button className={button} disabled={pending || isSelf}>{pending ? "Saving…" : "Save role"}</button>{isSelf ? <span className="text-xs text-slate-500">Your own role is locked.</span> : null}<div className="basis-full"><Feedback state={state} /></div></form>{confirmation.dialog}</>;
}

export function UserStatusForm({ id, status, isSelf }: { id: string; status: string; isSelf: boolean }) {
  const [state, action, pending] = useActionState(setUserStatusAction, initial);
  const next = status === "active" ? "suspended" : "active";
  const confirmation = useConfirmSubmit();
  return <><form action={action} onSubmit={(event) => confirmation.request(event, { title: next === "suspended" ? "Suspend this account?" : "Reactivate this account?", description: next === "suspended" ? "Protected access will be denied, while reservations and borrowing history remain preserved." : "Restore protected access for this account.", cancelLabel: "Keep status", confirmLabel: next === "suspended" ? "Suspend account" : "Reactivate account", variant: next === "suspended" ? "destructive" : "caution" })}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={next} /><button className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50" disabled={pending || isSelf}>{pending ? "Updating…" : status === "active" ? "Suspend" : "Reactivate"}</button>{isSelf ? <p className="mt-1 text-xs text-slate-500">Your own account cannot be suspended here.</p> : null}<Feedback state={state} /></form>{confirmation.dialog}</>;
}

export function PolicyForm({ policy }: { policy?: { id: string; title: string; content: string } }) {
  const [state, action, pending] = useActionState(savePolicyAction, initial);
  return <form action={action} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4"><h3 className="font-semibold">{policy ? "Edit draft" : "Create policy draft"}</h3>{policy ? <input type="hidden" name="id" value={policy.id} /> : null}<label className="text-sm font-medium">Title<input name="title" required maxLength={160} defaultValue={policy?.title ?? ""} className={`${input} mt-1 w-full`} /></label><label className="text-sm font-medium">Content<textarea name="content" required maxLength={10000} rows={5} defaultValue={policy?.content ?? ""} className={`${input} mt-1 w-full py-2`} /></label><p className="text-xs leading-5 text-amber-900">Drafts are provisional and do not state official library rules. Add approved source text only after library review.</p><button className={button} disabled={pending}>{pending ? "Saving…" : policy ? "Save draft" : "Create draft"}</button><Feedback state={state} /></form>;
}

export function PolicyActions({ id, status, classification }: { id: string; status: string; classification: string }) {
  const [approval, approve, approvalPending] = useActionState(approvePolicyAction, initial);
  const [retirement, retire, retirePending] = useActionState(retirePolicyAction, initial);
  const [official, classify, classifyPending] = useActionState(classifyPolicyAction, initial);
  const approveConfirmation = useConfirmSubmit();
  const retireConfirmation = useConfirmSubmit();
  const officialConfirmation = useConfirmSubmit();
  return <div className="grid gap-3 sm:grid-cols-2">{status === "draft" ? <><form action={approve} onSubmit={(event) => approveConfirmation.request(event, { title: "Approve prototype version?", description: "Make this policy version available to the prototype as approved information. This does not mean the library has approved it as official.", cancelLabel: "Keep draft", confirmLabel: "Approve prototype", variant: "caution" })}><input type="hidden" name="id" value={id} /><button className={button} disabled={approvalPending}>{approvalPending ? "Approving…" : "Approve prototype version"}</button><p className="mt-1 text-xs text-slate-500">Approval here does not mean library approval.</p><Feedback state={approval} /></form>{approveConfirmation.dialog}</> : null}{status === "approved" ? <><form action={retire} onSubmit={(event) => retireConfirmation.request(event, { title: "Retire this policy version?", description: "Historical policy text will remain available, but this version will no longer be active.", cancelLabel: "Keep version", confirmLabel: "Retire version", variant: "destructive" })}><input type="hidden" name="id" value={id} /><button className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold" disabled={retirePending}>{retirePending ? "Retiring…" : "Retire version"}</button><Feedback state={retirement} /></form>{retireConfirmation.dialog}</> : null}{status === "approved" && classification !== "official" ? <><form action={classify} onSubmit={(event) => officialConfirmation.request(event, { title: "Mark this version official?", description: "Confirm that the library has reviewed and approved this exact version as official before recording that classification.", cancelLabel: "Keep provisional", confirmLabel: "Mark official", variant: "caution" })}><input type="hidden" name="id" value={id} /><input type="hidden" name="confirmation" value="library-approved" /><button className="min-h-10 rounded-lg border border-amber-300 bg-amber-50 px-3 text-sm font-semibold text-amber-950" disabled={classifyPending}>{classifyPending ? "Recording…" : "Mark official after library approval"}</button><Feedback state={official} /></form>{officialConfirmation.dialog}</> : null}</div>;
}
