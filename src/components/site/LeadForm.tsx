"use client";

import { useKeepForm } from "@/lib/useKeepForm";
import { submitLead, type LeadState } from "@/app/actions";

type Option = { value: string; label: string };

export function LeadForm({
  projectId, residenceId, unitCode, interestOptions, light = false, cta = "Request a viewing", compact = false,
}: { projectId?: string; residenceId?: string; unitCode?: string; interestOptions?: Option[]; light?: boolean; cta?: string; compact?: boolean }) {
  const { state, pending, onSubmit } = useKeepForm<LeadState>(submitLead, null);
  const field = light ? "h-12 w-full border-0 border-b border-ink bg-transparent px-1 text-lg text-ink placeholder:text-ink/50 focus:outline-none" : "field";
  const label = light ? "flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink" : "label";

  if (state?.ok) {
    return <p role="status" className={`rounded-2xl p-6 text-lg ${light ? "bg-ink text-bone" : "bg-panel-2 text-bone"}`}>{state.message}</p>;
  }
  return (
    <form onSubmit={onSubmit} className={`grid gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
      <input type="hidden" name="projectId" value={projectId ?? ""} />
      <input type="hidden" name="residenceId" value={residenceId ?? ""} />
      <input type="hidden" name="unitCode" value={unitCode ?? ""} />
      <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className={label}>Full name<input name="name" required autoComplete="name" placeholder="Your name" className={field} /></label>
      <label className={label}>Phone<input name="phone" type="tel" required autoComplete="tel" placeholder="+971" className={field} /></label>
      {!compact && <label className={label}>Email<input name="email" type="email" autoComplete="email" placeholder="you@example.com" className={field} /></label>}
      {!compact && <label className={label}>Preferred date<input name="preferredDate" type="date" className={`${field} [color-scheme:dark]`} /></label>}
      {interestOptions && (
        <label className={`${label} sm:col-span-2`}>Interested in
          <select name="projectId" className={`${field} bg-panel`} defaultValue="">
            <option value="">Not sure yet</option>
            {interestOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      )}
      {!compact && <label className={`${label} sm:col-span-2`}>Message<textarea name="message" rows={3} placeholder="Anything we should know?" className={`${field} h-auto py-3`} /></label>}
      {state && !state.ok && <p role="alert" className="text-sm text-red-300 sm:col-span-2">{state.message}</p>}
      <button disabled={pending} className={`${light ? "btn-dark" : "btn-gold"} h-14 sm:col-span-2 disabled:opacity-60`}>{pending ? "Sending…" : cta}</button>
    </form>
  );
}
