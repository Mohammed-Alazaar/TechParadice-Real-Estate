"use client";

import { useMemo, useState } from "react";
import { FLOOR_PLAN } from "@/lib/units";
import { aed, pad2 } from "@/lib/format";
import { FilmButton } from "./MediaGallery";
import { LeadForm } from "./LeadForm";

export type PickUnit = { id: string; floor: number; slot: string; code: string; bedrooms: number; size: number; view: string; price: number; status: "AVAILABLE" | "RESERVED" | "SOLD" };

const DOT = { AVAILABLE: "#E2B877", RESERVED: "#7A6A4A", SOLD: "#33312C" } as const;
type BedFilter = "any" | 1 | 2 | 3 | "ph";

export function PickYourHome({ projectId, units, floors, filmId }: { projectId: string; units: PickUnit[]; floors: number; filmId?: string | null }) {
  const byFloor = useMemo(() => {
    const m = new Map<number, PickUnit[]>();
    for (const u of units) m.set(u.floor, [...(m.get(u.floor) ?? []), u]);
    return m;
  }, [units]);
  const firstFree = (f: number) => byFloor.get(f)?.find((u) => u.status === "AVAILABLE") ?? byFloor.get(f)?.[0];
  const startFloor = Math.min(floors, Math.max(1, Math.round(floors * 0.65)));
  const [floor, setFloor] = useState(startFloor);
  const [unitId, setUnitId] = useState<string | undefined>(firstFree(startFloor)?.id ?? units[0]?.id);
  const [bed, setBed] = useState<BedFilter>("any");
  const [booking, setBooking] = useState(false);

  const matches = (u: PickUnit) => bed === "any" || (bed === "ph" ? u.slot === "PH" : u.slot !== "PH" && u.bedrooms === bed);
  const floorUnits = byFloor.get(floor) ?? [];
  const isPH = floorUnits.length === 1 && floorUnits[0].slot === "PH";
  const sel = units.find((u) => u.id === unitId) ?? floorUnits[0];
  const free = units.filter((u) => u.status === "AVAILABLE").length;

  if (!units.length) return <p className="text-muted">Homes in this project will be released soon.</p>;

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-7">
        <div className="flex flex-col gap-4">
          <p className="eyebrow">Pick your home</p>
          <h2 className="display-serif text-[clamp(48px,6vw,96px)]">Choose a floor.<br /><em className="text-muted">Then your door.</em></h2>
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-xs tracking-[0.14em] text-muted">BEDROOMS</span>
          <div role="group" aria-label="Filter by bedrooms" className="flex flex-wrap gap-2">
            {([["any", "Any"], [1, "1 bed"], [2, "2 bed"], [3, "3 bed"], ["ph", "Penthouse"]] as const).map(([v, l]) => (
              <button key={String(v)} aria-pressed={bed === v} onClick={() => setBed(v)}
                className={`min-h-11 rounded-full border px-4 text-[13px] font-semibold transition-colors ${bed === v ? "border-gold bg-gold text-ink" : "border-bone/25 text-bone hover:border-gold"}`}>{l}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-7 lg:grid-cols-[minmax(240px,1fr)_minmax(0,2fr)_minmax(320px,1.2fr)]">
        {/* 1 · floors */}
        <div className="flex flex-col gap-3.5">
          <span className="text-xs tracking-[0.14em] text-muted">1 · FLOOR</span>
          <div role="group" aria-label="Floors" className="flex flex-col-reverse gap-1 rounded-[20px] border-t-[3px] border-gold bg-ink p-4">
            {Array.from({ length: floors }, (_, k) => k + 1).map((f) => {
              const list = byFloor.get(f) ?? [];
              const count = list.filter((u) => u.status === "AVAILABLE" && matches(u)).length;
              const on = f === floor;
              const ph = list.length === 1 && list[0].slot === "PH";
              return (
                <button key={f} aria-pressed={on} aria-label={`Floor ${f}, ${count} matching homes available`}
                  onClick={() => { setFloor(f); setUnitId(firstFree(f)?.id); setBooking(false); }}
                  className={`flex min-h-8 items-center gap-2.5 rounded-md px-3 text-[13px] font-semibold transition-all hover:translate-x-1 ${on ? "bg-bone text-ink" : "bg-panel-2 text-bone"} ${count === 0 && !on ? "opacity-40" : ""}`}>
                  <span className="w-6 text-left">{pad2(f)}</span>
                  <span className="flex flex-1 justify-center gap-1">
                    {list.map((u) => <span key={u.id} className="h-2 rounded-sm" style={{ width: ph ? 40 : 8, background: DOT[u.status], opacity: matches(u) ? 1 : 0.25 }} />)}
                  </span>
                  <span className="w-12 text-right text-[11px]">{ph ? "PH" : `${count} free`}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2 · plan */}
        <div className="flex min-w-0 flex-col gap-3.5">
          <div className="flex justify-between text-xs tracking-[0.14em] text-muted"><span>2 · FLOOR {pad2(floor)} PLAN</span><span>N ↑</span></div>
          <div key={floor} className="swap-in relative rounded-[20px] border border-bone/10 bg-ink px-4 pb-6 pt-11 sm:px-7">
            <span className="absolute inset-x-0 top-3.5 text-center text-[11px] tracking-[0.2em] text-gold">WATER &amp; SKYLINE VIEW</span>
            {isPH ? (
              <button onClick={() => setUnitId(floorUnits[0].id)} className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 rounded-md border-2 border-gold bg-gold text-ink">
                <span className="font-serif text-5xl">The Penthouse</span>
                <span className="text-sm">{floorUnits[0].bedrooms} bed · {floorUnits[0].size} m² · {floorUnits[0].view} view · whole floor</span>
              </button>
            ) : (
              <div className="grid grid-cols-3 grid-rows-[150px_56px_150px] gap-2 rounded-md border-2 border-bone/35 p-2 sm:grid-rows-[170px_64px_170px]">
                {floorUnits.map((u) => {
                  const pos = FLOOR_PLAN.find((p) => p.slot === u.slot);
                  const on = u.id === sel?.id;
                  const bg = on ? "bg-gold text-ink" : u.status === "AVAILABLE" ? "bg-[#2A2620] text-bone border-gold/55" : u.status === "RESERVED" ? "bg-[#3A3226] text-bone border-bone/10" : "bg-[#181816] text-faint border-bone/10";
                  return (
                    <button key={u.id} aria-pressed={on} aria-label={`Residence ${u.code}, ${u.bedrooms} bedroom, ${u.status.toLowerCase()}`} onClick={() => { setUnitId(u.id); setBooking(false); }}
                      style={{ gridColumn: pos?.col, gridRow: pos?.row, opacity: matches(u) ? 1 : 0.28 }}
                      className={`flex flex-col items-start justify-between rounded border p-3 text-left transition-all hover:-translate-y-0.5 sm:p-4 ${bg}`}>
                      <span className="font-serif text-[28px] leading-none sm:text-[34px]">{u.code}</span>
                      <span className="text-[11px] sm:text-xs">{u.bedrooms} bed · {u.size} m²</span>
                      <span className="text-[10px] font-bold tracking-[0.14em]">{u.status}</span>
                    </button>
                  );
                })}
                <div className="col-span-3 row-start-2 flex items-center justify-center gap-3 rounded border border-dashed border-bone/20 text-[10px] tracking-[0.16em] text-faint">
                  <span className="hidden sm:inline">CORRIDOR</span><span className="border border-bone/30 px-3 py-2 text-muted">LIFTS · STAIRS</span><span className="hidden sm:inline">CORRIDOR</span>
                </div>
              </div>
            )}
            <span className="mt-3 block text-center text-[11px] tracking-[0.2em] text-muted">GARDEN &amp; POOL VIEW</span>
          </div>
          <div className="flex flex-wrap gap-5 text-xs text-muted">
            {(["AVAILABLE", "RESERVED", "SOLD"] as const).map((s) => <span key={s} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: DOT[s] }} />{s[0] + s.slice(1).toLowerCase()}</span>)}
          </div>
        </div>

        {/* 3 · details */}
        {sel && (
          <div key={sel.id} className="swap-in flex flex-col gap-5 rounded-3xl bg-bone p-7 text-ink">
            <div className="flex items-center justify-between">
              <span className="text-xs tracking-[0.14em] text-[#5E5848]">3 · YOUR HOME</span>
              <span className={`chip ${sel.status === "AVAILABLE" ? "bg-ink text-gold" : sel.status === "RESERVED" ? "bg-gold-dim text-bone" : "bg-[#C9C1B1] text-[#3A3833]"}`}>{sel.status[0] + sel.status.slice(1).toLowerCase()}</span>
            </div>
            <h3 className="font-serif text-6xl leading-[0.9]">{sel.slot === "PH" ? "The Penthouse" : `Residence ${sel.code}`}</h3>
            <dl className="grid grid-cols-2 gap-x-5 gap-y-4">
              {[["Bedrooms", sel.bedrooms], ["Size", `${sel.size} m²`], ["View", sel.view], ["Floor", pad2(sel.floor)]].map(([k, v]) => (
                <div key={k} className="flex flex-col gap-0.5"><dt className="text-[11px] tracking-[0.14em] text-[#5E5848] uppercase">{k}</dt><dd className="text-lg font-semibold">{v}</dd></div>
              ))}
            </dl>
            <div className="flex items-baseline justify-between border-t border-ink/15 pt-4">
              <span className="text-sm text-[#5E5848]">Price</span>
              <span className="font-serif text-[40px]">{sel.status === "SOLD" ? "Sold" : aed(sel.price)}</span>
            </div>
            {booking ? (
              <LeadForm projectId={projectId} unitCode={sel.code} light compact cta={`Book a viewing of ${sel.code}`} />
            ) : (
              <div className="flex flex-col gap-2.5">
                <button onClick={() => setBooking(true)} className="btn-dark h-[52px]">{sel.status === "SOLD" ? `Join the waitlist for ${sel.code}` : `Book a viewing of ${sel.code}`}</button>
                {filmId && <FilmButton youtubeId={filmId} label={`Film of the view from floor ${sel.floor}`} className="btn h-[52px] border border-ink text-ink hover:bg-ink hover:text-bone">▶ Watch the view from floor {pad2(sel.floor)}</FilmButton>}
              </div>
            )}
          </div>
        )}
      </div>
      <p className="text-sm text-muted">{free} of {units.length} homes still available · prices shown are list prices</p>
    </div>
  );
}
