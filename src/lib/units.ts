/** The standard floor plate used by "Pick your home": six homes around a central core, plus an optional penthouse floor. */
export const FLOOR_PLAN = [
  { slot: "A", bedrooms: 2, size: 128, view: "Water", col: 1, row: 1 },
  { slot: "B", bedrooms: 1, size: 82, view: "Water", col: 2, row: 1 },
  { slot: "C", bedrooms: 3, size: 176, view: "Water & skyline", col: 3, row: 1 },
  { slot: "D", bedrooms: 3, size: 168, view: "Garden & pool", col: 1, row: 3 },
  { slot: "E", bedrooms: 1, size: 79, view: "Pool", col: 2, row: 3 },
  { slot: "F", bedrooms: 2, size: 124, view: "Skyline", col: 3, row: 3 },
] as const;

export const PENTHOUSE = { slot: "PH", bedrooms: 4, size: 410, view: "360°" };

/** Price per m² grows 1.5% per floor. */
export function suggestedPrice(size: number, floor: number, basePerSqm = 14500) {
  return Math.round((size * basePerSqm * (1 + floor * 0.015)) / 1000) * 1000;
}

export function generateUnits(floors: number, hasPenthouse: boolean, basePerSqm = 14500) {
  const units: { floor: number; slot: string; code: string; bedrooms: number; size: number; view: string; price: number }[] = [];
  const typical = hasPenthouse ? floors - 1 : floors;
  for (let f = 1; f <= typical; f++) {
    for (const p of FLOOR_PLAN) {
      units.push({ floor: f, slot: p.slot, code: `${f}${p.slot}`, bedrooms: p.bedrooms, size: p.size, view: p.view, price: suggestedPrice(p.size, f, basePerSqm) });
    }
  }
  if (hasPenthouse) {
    units.push({ floor: floors, slot: "PH", code: "PH", bedrooms: PENTHOUSE.bedrooms, size: PENTHOUSE.size, view: PENTHOUSE.view, price: suggestedPrice(PENTHOUSE.size, floors, basePerSqm * 1.6) });
  }
  return units;
}
