import Link from "next/link";

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-serif text-5xl leading-none">{title}</h1>
        {sub && <p className="text-sm text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-bone/10 bg-panel p-6 ${className}`}>{children}</section>;
}

export function Stat({ label, value, hint, href }: { label: string; value: React.ReactNode; hint?: string; href?: string }) {
  const body = (
    <>
      <span className="text-xs tracking-[0.14em] text-muted uppercase">{label}</span>
      <span className="font-serif text-5xl leading-none">{value}</span>
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </>
  );
  const cls = "flex flex-col gap-3 rounded-2xl border border-bone/10 bg-panel p-6 transition-colors hover:border-gold/50";
  return href ? <Link href={href} className={cls}>{body}</Link> : <div className={cls}>{body}</div>;
}

const tone: Record<string, string> = {
  AVAILABLE: "bg-gold/15 text-gold", RESERVED: "bg-[#7A6A4A]/40 text-bone", SOLD: "bg-bone/10 text-muted",
  UNDER_CONSTRUCTION: "bg-gold/15 text-gold", READY: "bg-bone/15 text-bone",
  NEW: "bg-gold text-ink", CONTACTED: "bg-sky-400/15 text-sky-200", VIEWING_BOOKED: "bg-violet-400/15 text-violet-200", WON: "bg-emerald-400/15 text-emerald-200", LOST: "bg-bone/10 text-muted",
};
export function Badge({ value, label }: { value: string; label: string }) {
  return <span className={`chip whitespace-nowrap ${tone[value] ?? "bg-bone/10"}`}>{label}</span>;
}
