"use client";

import { useMemo, useState, useTransition } from "react";
import { addMissingUnits, regenerateUnits, setFloorStatus, setUnitsStatus, updateUnit } from "@/app/admin/actions";
import { aed, pad2 } from "@/lib/format";

type Status = "AVAILABLE" | "RESERVED" | "SOLD";
type Unit = { id: string; floor: number; slot: string; code: string; bedrooms: number; size: number; view: string; price: number; status: Status };
const COLORS = { AVAILABLE: "border-gold/60 bg-[#2A2620]", RESERVED: "border-bone/10 bg-[#3A3226]", SOLD: "border-bone/5 bg-[#181816] text-faint" };
const LABELS: Record<Status, string> = { AVAILABLE: "Available", RESERVED: "Reserved", SOLD: "Sold" };

/**
 * Floor-by-floor grid of every home.
 * - Click a home to edit its price, size or status.
 * - Turn on "Select several" (or Ctrl/⌘-click a home) to pick many homes, then set their status in one go.
 *   In that mode, click a floor number to pick the whole floor, and Shift-click to pick a range.
 */
export function UnitsManager({ projectId, units, floors }: { projectId: string; units: Unit[]; floors: number }) {
  const [selected, setSelected] = useState<Unit | null>(null);
  const [multi, setMulti] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [anchor, setAnchor] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [base, setBase] = useState(14500);
  const byFloor = useMemo(() => {
    const m = new Map<number, Unit[]>();
    units.forEach((u) => m.set(u.floor, [...(m.get(u.floor) ?? []), u]));
    return m;
  }, [units]);
  const maxFloor = Math.max(floors, ...units.map((u) => u.floor), 0);
  // Order used for Shift-click ranges: floor by floor, left to right.
  const ordered = useMemo(() => [...units].sort((a, b) => a.floor - b.floor || a.slot.localeCompare(b.slot)), [units]);
  const pickedUnits = units.filter((u) => picked.has(u.id));
  const emptyFloors = Array.from({ length: floors }, (_, k) => k + 1).filter((f) => !byFloor.has(f));
  const [notice, setNotice] = useState<string | null>(null);

  const addMissing = () => start(async () => {
    const r = await addMissingUnits(projectId, base);
    setNotice(r.created
      ? `Added ${r.created} new ${r.created === 1 ? "home" : "homes"}${r.movedPenthouse ? " and moved the penthouse up to the top floor" : ""}. Existing homes were kept as they were.`
      : "Nothing to add — every floor already has its homes.");
  });

  const enterMulti = (initial: string[] = []) => { setMulti(true); setSelected(null); setPicked(new Set(initial)); setAnchor(initial.at(-1) ?? null); };
  const exitMulti = () => { setMulti(false); setPicked(new Set()); setAnchor(null); };

  const toggle = (ids: string[], on?: boolean) => setPicked((prev) => {
    const next = new Set(prev);
    const turnOn = on ?? ids.some((id) => !next.has(id));
    ids.forEach((id) => (turnOn ? next.add(id) : next.delete(id)));
    return next;
  });

  const clickUnit = (u: Unit, e: React.MouseEvent) => {
    if (!multi) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        enterMulti(selected && selected.id !== u.id ? [selected.id, u.id] : [u.id]);
        return;
      }
      setSelected(u);
      return;
    }
    if (e.shiftKey && anchor) {
      const a = ordered.findIndex((x) => x.id === anchor);
      const b = ordered.findIndex((x) => x.id === u.id);
      if (a !== -1 && b !== -1) {
        toggle(ordered.slice(Math.min(a, b), Math.max(a, b) + 1).map((x) => x.id), true);
        setAnchor(u.id);
        return;
      }
    }
    toggle([u.id]);
    setAnchor(u.id);
  };

  const applyBulk = (status: Status) => {
    const ids = [...picked];
    if (!ids.length) return;
    start(async () => { await setUnitsStatus(projectId, ids, status); setPicked(new Set()); setAnchor(null); });
  };

  const pickWhere = (fn: (u: Unit) => boolean) => toggle(units.filter(fn).map((u) => u.id), true);

  const save = (form: FormData) => {
    if (!selected) return;
    const values = { bedrooms: Number(form.get("bedrooms")), size: Number(form.get("size")), view: String(form.get("view")), price: Number(form.get("price")), status: String(form.get("status")) as Status };
    start(async () => { await updateUnit(selected.id, values); setSelected(null); });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
          <span>{units.filter((u) => u.status === "AVAILABLE").length} available</span>
          <span>{units.filter((u) => u.status === "RESERVED").length} reserved</span>
          <span>{units.filter((u) => u.status === "SOLD").length} sold</span>
          {pending && <span className="text-gold">Saving…</span>}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <button type="button" aria-pressed={multi} onClick={() => (multi ? exitMulti() : enterMulti())}
            className={`${multi ? "btn-gold" : "btn-ghost"} min-h-11`}>
            {multi ? "Done selecting" : "Select several"}
          </button>
          <label className="label">Base price per m² (AED)<input type="number" value={base} onChange={(e) => setBase(Number(e.target.value))} className="field h-11 w-40" /></label>
          <button type="button" className="btn-gold min-h-11" disabled={pending || !emptyFloors.length} onClick={addMissing}
            title={emptyFloors.length ? `Create homes on floor${emptyFloors.length > 1 ? "s" : ""} ${emptyFloors.join(", ")} only` : "Every floor already has homes"}>
            {emptyFloors.length ? `Add homes to ${emptyFloors.length} new floor${emptyFloors.length > 1 ? "s" : ""}` : "No new floors"}
          </button>
          <button type="button" className="btn-ghost min-h-11" onClick={() => { if (confirm(`Replace ALL ${units.length} homes with a fresh set for ${floors} floors? Every status and price edit will be lost.\n\nTip: to only fill newly added floors, use “Add homes to new floors” instead.`)) { setNotice(null); start(() => regenerateUnits(projectId, base)); } }}>Regenerate all</button>
        </div>
      </div>
      {notice && (
        <p role="status" className="flex items-start justify-between gap-4 rounded-xl bg-emerald-400/10 p-4 text-sm text-emerald-200">
          {notice}<button type="button" aria-label="Dismiss" className="text-emerald-200/70 hover:text-emerald-100" onClick={() => setNotice(null)}>✕</button>
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="flex flex-col-reverse gap-1.5 overflow-x-auto rounded-2xl bg-ink p-4 select-none">
          {Array.from({ length: maxFloor }, (_, k) => k + 1).map((f) => {
            const floorUnits = byFloor.get(f) ?? [];
            const floorAllPicked = floorUnits.length > 0 && floorUnits.every((u) => picked.has(u.id));
            return (
              <div key={f} className="flex items-stretch gap-2">
                <div className="flex w-24 shrink-0 items-center gap-1">
                  {multi ? (
                    <button type="button" disabled={!floorUnits.length} onClick={() => toggle(floorUnits.map((u) => u.id))}
                      aria-label={`${floorAllPicked ? "Unselect" : "Select"} all homes on floor ${f}`} aria-pressed={floorAllPicked}
                      className={`flex h-8 w-full items-center justify-center gap-1.5 rounded-md border text-sm font-semibold ${floorAllPicked ? "border-gold bg-gold/15 text-gold" : "border-bone/10 hover:border-gold/60"}`}>
                      {pad2(f)} <span className="text-[10px] font-normal opacity-70">{floorAllPicked ? "✓ all" : "all"}</span>
                    </button>
                  ) : (
                    <>
                      <span className="w-7 text-sm font-semibold">{pad2(f)}</span>
                      <select aria-label={`Set all homes on floor ${f}`} value="" onChange={(e) => { const v = e.target.value as Status; if (v) start(() => setFloorStatus(projectId, f, v)); }} className="h-8 w-16 rounded-md border border-bone/10 bg-panel text-[11px]">
                        <option value="">All…</option><option value="AVAILABLE">Avail.</option><option value="RESERVED">Res.</option><option value="SOLD">Sold</option>
                      </select>
                    </>
                  )}
                </div>
                <div className="flex flex-1 gap-1.5">
                  {floorUnits.map((u) => {
                    const isOn = multi ? picked.has(u.id) : selected?.id === u.id;
                    return (
                      <button key={u.id} type="button" onClick={(e) => clickUnit(u, e)} aria-pressed={isOn}
                        className={`relative flex min-w-[84px] flex-1 flex-col items-start rounded-md border px-2.5 py-1.5 text-left text-xs ${COLORS[u.status]} ${isOn ? "ring-2 ring-gold" : ""}`}>
                        {multi && (
                          <span aria-hidden className={`absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded border text-[10px] ${isOn ? "border-gold bg-gold text-ink" : "border-bone/30"}`}>{isOn ? "✓" : ""}</span>
                        )}
                        <span className="font-semibold">{u.code}</span>
                        <span className="opacity-80">{u.bedrooms}b · {u.size}m²</span>
                      </button>
                    );
                  })}
                  {!floorUnits.length && <span className="self-center text-xs text-faint">No homes on this floor — regenerate units.</span>}
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-bone/10 bg-panel-2 p-5 xl:sticky xl:top-6 xl:self-start">
          {multi ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between">
                <h3 className="font-serif text-4xl">{picked.size}</h3>
                <span className="text-xs text-muted">{picked.size === 1 ? "home selected" : "homes selected"}</span>
              </div>
              {pickedUnits.length > 0 ? (
                <p className="max-h-24 overflow-y-auto text-xs text-muted">{pickedUnits.map((u) => u.code).join(", ")}</p>
              ) : (
                <p className="text-sm text-muted">Click homes to select them. Click a floor number to select the whole floor, or Shift-click to select a range.</p>
              )}

              <div className="flex flex-col gap-2">
                <span className="label">Set status of selected homes</span>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(LABELS) as Status[]).map((s) => (
                    <button key={s} type="button" disabled={!picked.size || pending} onClick={() => applyBulk(s)}
                      className={`min-h-11 rounded-md border px-2 text-xs font-semibold disabled:opacity-40 ${COLORS[s]} hover:ring-2 hover:ring-gold/60`}>
                      {LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="label">Quick select</span>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button type="button" className="rounded-full border border-bone/15 px-3 py-1.5 hover:border-gold" onClick={() => pickWhere(() => true)}>All homes</button>
                  {(Object.keys(LABELS) as Status[]).map((s) => (
                    <button key={s} type="button" className="rounded-full border border-bone/15 px-3 py-1.5 hover:border-gold" onClick={() => pickWhere((u) => u.status === s)}>All {LABELS[s].toLowerCase()}</button>
                  ))}
                  <button type="button" disabled={!picked.size} className="rounded-full border border-bone/15 px-3 py-1.5 hover:border-gold disabled:opacity-40" onClick={() => { setPicked(new Set()); setAnchor(null); }}>Clear</button>
                </div>
              </div>

              <button type="button" className="btn-ghost min-h-11" onClick={exitMulti}>Done selecting</button>
            </div>
          ) : selected ? (
            <form key={selected.id} action={save} className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between"><h3 className="font-serif text-4xl">{selected.code}</h3><span className="text-xs text-muted">Floor {selected.floor}</span></div>
              <label className="label">Status<select name="status" defaultValue={selected.status} className="field bg-panel"><option value="AVAILABLE">Available</option><option value="RESERVED">Reserved</option><option value="SOLD">Sold</option></select></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="label">Bedrooms<input name="bedrooms" type="number" min={0} defaultValue={selected.bedrooms} className="field" /></label>
                <label className="label">Size m²<input name="size" type="number" min={10} defaultValue={selected.size} className="field" /></label>
              </div>
              <label className="label">View<input name="view" defaultValue={selected.view} className="field normal-case" /></label>
              <label className="label">Price (AED)<input name="price" type="number" min={0} defaultValue={selected.price} className="field" /></label>
              <p className="text-xs text-muted">Shows on site as {aed(selected.price)}</p>
              <div className="flex gap-3"><button className="btn-gold min-h-11 flex-1" disabled={pending}>Save home</button><button type="button" className="btn-ghost min-h-11" onClick={() => setSelected(null)}>Close</button></div>
            </form>
          ) : (
            <div className="flex flex-col gap-3 text-sm text-muted">
              <p>Select a home on the left to change its price, size or status. Changes show on the “Pick your home” page right away.</p>
              <p>To change many homes at once, press <button type="button" className="text-gold underline underline-offset-2" onClick={() => enterMulti()}>Select several</button> or Ctrl/⌘-click homes.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
