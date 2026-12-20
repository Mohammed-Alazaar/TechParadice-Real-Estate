"use client";

import { useTransition } from "react";
import { useKeepForm } from "@/lib/useKeepForm";
import { saveProject, saveResidence, saveSettings, changePassword, type FormState } from "@/app/admin/actions";

function Field({ label, name, defaultValue, type = "text", required, hint, span = false, ...rest }: { label: string; name: string; defaultValue?: string | number | null; type?: string; required?: boolean; hint?: string; span?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`label ${span ? "sm:col-span-2" : ""}`}>
      {label}
      <input name={name} type={type} defaultValue={defaultValue ?? ""} required={required} className="field normal-case tracking-normal" {...rest} />
      {hint && <span className="text-[11px] normal-case tracking-normal text-faint">{hint}</span>}
    </label>
  );
}

function Area({ label, name, defaultValue, rows = 4, hint }: { label: string; name: string; defaultValue?: string; rows?: number; hint?: string }) {
  return (
    <label className="label sm:col-span-2">
      {label}
      <textarea name={name} rows={rows} defaultValue={defaultValue} className="field h-auto py-3 normal-case tracking-normal" />
      {hint && <span className="text-[11px] normal-case tracking-normal text-faint">{hint}</span>}
    </label>
  );
}

function Check({ label, name, defaultChecked }: { label: string; name: string; defaultChecked?: boolean }) {
  return (
    <label className="flex min-h-11 items-center gap-3 text-sm">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-5 w-5 accent-[#E2B877]" />{label}
    </label>
  );
}

function Select({ label, name, defaultValue, options }: { label: string; name: string; defaultValue?: string; options: [string, string][] }) {
  return (
    <label className="label">
      {label}
      <select name={name} defaultValue={defaultValue} className="field bg-panel normal-case tracking-normal">
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
}

function Feedback({ state }: { state: FormState }) {
  if (!state) return null;
  return <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-emerald-300" : "text-red-300"}`}>{state.message}</p>;
}

type ProjectValues = { id: string; name: string; slug: string; area: string; tagline: string; description: string; status: string; progress: number; handover: string; floors: number; hasPenthouse: boolean; featured: boolean; published: boolean; sort: number; amenities: string[]; nearby: unknown; paymentPlan: unknown };

export function ProjectForm({ project }: { project?: ProjectValues }) {
  const { state, pending, onSubmit } = useKeepForm<FormState>(saveProject, null);
  const nearby = ((project?.nearby as { place: string; time: string }[]) ?? []).map((n) => `${n.place} | ${n.time}`).join("\n");
  const plan = ((project?.paymentPlan as { pct: number; label: string }[]) ?? []).map((p) => `${p.pct} | ${p.label}`).join("\n");
  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      <input type="hidden" name="id" value={project?.id ?? ""} />
      <Field label="Project name" name="name" defaultValue={project?.name} required />
      <Field label="Web address" name="slug" defaultValue={project?.slug} hint="Leave empty to make it from the name." />
      <Field label="Area" name="area" defaultValue={project?.area} required placeholder="Dubai Creek Harbour" />
      <Field label="Handover" name="handover" defaultValue={project?.handover} required placeholder="Q2 2028" />
      <Field label="Tagline" name="tagline" defaultValue={project?.tagline} required span />
      <Area label="Description" name="description" defaultValue={project?.description} />
      <Select label="Status" name="status" defaultValue={project?.status ?? "UNDER_CONSTRUCTION"} options={[["UNDER_CONSTRUCTION", "Under construction"], ["READY", "Ready to move in"]]} />
      <Field label="Construction progress %" name="progress" type="number" min={0} max={100} defaultValue={project?.progress ?? 0} />
      <Field label="Floors" name="floors" type="number" min={1} max={120} defaultValue={project?.floors ?? 10} hint={project ? "If you change floors, regenerate units below." : "Units are created automatically."} />
      <Field label="Order on site" name="sort" type="number" defaultValue={project?.sort ?? 0} />
      <Area label="Amenities" name="amenities" rows={4} defaultValue={project?.amenities.join("\n")} hint="One per line." />
      <Area label="Around you" name="nearby" rows={4} defaultValue={nearby} hint="One per line: Place | time. Example: Downtown Dubai | 10 min drive" />
      <Area label="Payment plan" name="paymentPlan" rows={4} defaultValue={plan} hint="One per line: percent | label. Example: 10 | On booking" />
      <div className="flex flex-wrap gap-x-8 sm:col-span-2">
        <Check label="Top floor is a penthouse" name="hasPenthouse" defaultChecked={project?.hasPenthouse ?? true} />
        <Check label="Featured on homepage" name="featured" defaultChecked={project?.featured ?? true} />
        <Check label="Published (visible on site)" name="published" defaultChecked={project?.published ?? true} />
      </div>
      <div className="flex items-center gap-4 sm:col-span-2">
        <button disabled={pending} className="btn-gold disabled:opacity-60">{pending ? "Saving…" : project ? "Save changes" : "Create project"}</button>
        <Feedback state={state} />
      </div>
    </form>
  );
}

type ResidenceValues = { id: string; title: string; slug: string; area: string; description: string; bedrooms: number; bathrooms: number; size: number; plot: number | null; price: number; status: string; features: string[]; featured: boolean; published: boolean; sort: number };

export function ResidenceForm({ residence }: { residence?: ResidenceValues }) {
  const { state, pending, onSubmit } = useKeepForm<FormState>(saveResidence, null);
  const r = residence;
  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      <input type="hidden" name="id" value={r?.id ?? ""} />
      <Field label="Title" name="title" defaultValue={r?.title} required />
      <Field label="Web address" name="slug" defaultValue={r?.slug} hint="Leave empty to make it from the title." />
      <Field label="Area" name="area" defaultValue={r?.area} required />
      <Select label="Status" name="status" defaultValue={r?.status ?? "AVAILABLE"} options={[["AVAILABLE", "Available"], ["RESERVED", "Reserved"], ["SOLD", "Sold"]]} />
      <Area label="Description" name="description" defaultValue={r?.description} />
      <Field label="Bedrooms" name="bedrooms" type="number" min={0} defaultValue={r?.bedrooms ?? 3} />
      <Field label="Bathrooms" name="bathrooms" type="number" min={0} defaultValue={r?.bathrooms ?? 3} />
      <Field label="Built-up size (m²)" name="size" type="number" min={10} defaultValue={r?.size} required />
      <Field label="Plot (m²)" name="plot" type="number" min={0} defaultValue={r?.plot ?? ""} hint="Optional." />
      <Field label="Price (AED)" name="price" type="number" min={0} defaultValue={r?.price} required />
      <Field label="Order on site" name="sort" type="number" defaultValue={r?.sort ?? 0} />
      <Area label="Features" name="features" defaultValue={r?.features.join("\n")} hint="One per line." />
      <div className="flex flex-wrap gap-x-8 sm:col-span-2">
        <Check label="Featured on homepage" name="featured" defaultChecked={r?.featured ?? false} />
        <Check label="Published (visible on site)" name="published" defaultChecked={r?.published ?? true} />
      </div>
      <div className="flex items-center gap-4 sm:col-span-2">
        <button disabled={pending} className="btn-gold disabled:opacity-60">{pending ? "Saving…" : r ? "Save changes" : "Create residence"}</button>
        <Feedback state={state} />
      </div>
    </form>
  );
}

type SettingsValues = { companyName: string; phone: string; email: string; address: string; instagram: string; youtube: string; linkedin: string; heroFilmId: string };

export function SettingsForm({ s }: { s: SettingsValues }) {
  const { state, pending, onSubmit } = useKeepForm<FormState>(saveSettings, null);
  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      <Field label="Company name" name="companyName" defaultValue={s.companyName} required />
      <Field label="Phone" name="phone" defaultValue={s.phone} />
      <Field label="Email" name="email" type="email" defaultValue={s.email} />
      <Field label="Office address" name="address" defaultValue={s.address} />
      <Field label="Instagram link" name="instagram" type="url" defaultValue={s.instagram} />
      <Field label="YouTube channel" name="youtube" type="url" defaultValue={s.youtube} />
      <Field label="LinkedIn link" name="linkedin" type="url" defaultValue={s.linkedin} />
      <Field label="Homepage film (YouTube link)" name="heroFilm" defaultValue={s.heroFilmId ? `https://youtu.be/${s.heroFilmId}` : ""} hint="Plays in the film section on the homepage." />
      <div className="flex items-center gap-4 sm:col-span-2">
        <button disabled={pending} className="btn-gold disabled:opacity-60">{pending ? "Saving…" : "Save settings"}</button>
        <Feedback state={state} />
      </div>
    </form>
  );
}

export function PasswordForm() {
  const { state, pending, onSubmit } = useKeepForm<FormState>(changePassword, null);
  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      <Field label="Current password" name="current" type="password" autoComplete="current-password" required />
      <Field label="New password" name="next" type="password" autoComplete="new-password" minLength={10} required hint="At least 10 characters." />
      <div className="flex items-center gap-4 sm:col-span-2">
        <button disabled={pending} className="btn-ghost disabled:opacity-60">{pending ? "Updating…" : "Change password"}</button>
        <Feedback state={state} />
      </div>
    </form>
  );
}

export function ConfirmButton({ action, label, confirmText, className = "btn-ghost text-red-300 border-red-300/30 hover:border-red-300 hover:text-red-200" }: { action: () => Promise<void>; label: string; confirmText: string; className?: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} className={className} onClick={() => { if (window.confirm(confirmText)) start(() => action()); }}>
      {pending ? "Working…" : label}
    </button>
  );
}
