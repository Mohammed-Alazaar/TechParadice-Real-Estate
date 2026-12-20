"use client";

import { useState, useTransition } from "react";
import { deleteLead, updateLead } from "@/app/admin/actions";
import { statusLabel } from "@/lib/format";
import { Badge } from "./ui";

type Lead = { id: string; name: string; phone: string; email: string | null; message: string | null; preferredDate: string | null; unitCode: string | null; status: keyof typeof statusLabel & ("NEW" | "CONTACTED" | "VIEWING_BOOKED" | "WON" | "LOST"); notes: string | null; createdAt: string; about: { label: string; href: string } | null };

export function LeadRow({ lead }: { lead: Lead }) {
  const [open, setOpen] = useState(lead.status === "NEW");
  const [pending, start] = useTransition();
  const date = new Date(lead.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <article className="rounded-2xl border border-bone/10 bg-panel">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-left">
        <span className="flex min-w-0 flex-col gap-1">
          <span className="font-semibold">{lead.name}</span>
          <span className="text-xs text-muted">{lead.about?.label ?? "General enquiry"}{lead.unitCode ? ` · home ${lead.unitCode}` : ""} · {date}</span>
        </span>
        <span className="flex items-center gap-3">{pending && <span className="text-xs text-gold">Saving…</span>}<Badge value={lead.status} label={statusLabel[lead.status]} /><span aria-hidden="true" className="text-muted">{open ? "−" : "+"}</span></span>
      </button>
      {open && (
        <div className="grid gap-5 border-t border-bone/10 p-5 md:grid-cols-[1fr_1fr]">
          <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-sm">
            <dt className="text-muted">Phone</dt><dd><a href={`tel:${lead.phone.replace(/\s/g, "")}`} className="text-gold">{lead.phone}</a></dd>
            {lead.email && <><dt className="text-muted">Email</dt><dd><a href={`mailto:${lead.email}`} className="text-gold">{lead.email}</a></dd></>}
            {lead.preferredDate && <><dt className="text-muted">Preferred date</dt><dd>{lead.preferredDate}</dd></>}
            {lead.about && <><dt className="text-muted">Interested in</dt><dd><a href={lead.about.href} target="_blank" className="hover:text-gold">{lead.about.label}{lead.unitCode ? ` · ${lead.unitCode}` : ""} ↗</a></dd></>}
            {lead.message && <><dt className="text-muted">Message</dt><dd className="whitespace-pre-line">{lead.message}</dd></>}
          </dl>
          <div className="flex flex-col gap-3">
            <label className="label">Status
              <select defaultValue={lead.status} onChange={(e) => start(() => updateLead(lead.id, { status: e.target.value as Lead["status"] }))} className="field bg-panel">
                {(["NEW", "CONTACTED", "VIEWING_BOOKED", "WON", "LOST"] as const).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
              </select>
            </label>
            <label className="label">Notes
              <textarea defaultValue={lead.notes ?? ""} rows={3} placeholder="Call notes, budget, next step…" onBlur={(e) => { if (e.target.value !== (lead.notes ?? "")) start(() => updateLead(lead.id, { notes: e.target.value })); }} className="field h-auto py-3 normal-case tracking-normal" />
            </label>
            <button onClick={() => { if (confirm(`Delete the lead from ${lead.name}?`)) start(() => deleteLead(lead.id)); }} className="self-start text-xs text-red-300 hover:text-red-200">Delete lead</button>
          </div>
        </div>
      )}
    </article>
  );
}
