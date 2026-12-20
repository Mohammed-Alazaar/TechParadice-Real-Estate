export function aed(value: number) {
  if (value >= 1_000_000) return `AED ${(value / 1_000_000).toFixed(value >= 10_000_000 ? 1 : 2).replace(/\.?0+$/, "")}M`;
  return `AED ${value.toLocaleString("en-US")}`;
}

export const statusLabel = {
  UNDER_CONSTRUCTION: "Under construction",
  READY: "Ready to move in",
  AVAILABLE: "Available",
  RESERVED: "Reserved",
  SOLD: "Sold",
  NEW: "New",
  CONTACTED: "Contacted",
  VIEWING_BOOKED: "Viewing booked",
  WON: "Won",
  LOST: "Lost",
} as const;

export function slugify(text: string) {
  return text.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-");
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
