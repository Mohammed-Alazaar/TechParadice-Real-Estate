import Link from "next/link";
import { aed, statusLabel } from "@/lib/format";

/** Image with a tinted background, so a slow or missing photo still looks intentional. */
export function Photo({ src, alt, className = "", priority = false }: { src: string | null; alt: string; className?: string; priority?: boolean }) {
  return (
    <div className={`img-tile ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} />}
    </div>
  );
}

export function Progress({ value, ready }: { value: number; ready?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between text-xs text-muted"><span>{ready ? "Completed" : "Construction"}</span><span>{value}%</span></div>
      <div className="h-[3px] bg-bone/12"><div className={`h-[3px] ${ready ? "bg-bone" : "bg-gold"}`} style={{ width: `${value}%` }} /></div>
    </div>
  );
}

type CardProject = { slug: string; name: string; area: string; status: "UNDER_CONSTRUCTION" | "READY"; progress: number; handover: string; cover: string | null; filmCount: number; photoCount: number; priceFrom: number };

export function ProjectCard({ p, index }: { p: CardProject; index: number }) {
  return (
    <Link href={`/projects/${p.slug}`} className="zoom-on-hover group flex w-[min(560px,85vw)] shrink-0 snap-start flex-col gap-4">
      <div className="relative overflow-hidden rounded-[28px]">
        <Photo src={p.cover} alt={p.name} className="aspect-[5/4]" />
        <span className="absolute left-6 top-5 font-serif text-6xl text-bone drop-shadow">{String(index + 1).padStart(2, "0")}</span>
        {(p.status === "READY" || p.filmCount + p.photoCount > 0) && (
          <span className={`chip absolute right-5 top-6 ${p.status === "READY" ? "bg-bone text-ink" : "bg-gold text-ink"}`}>
            {p.status === "READY" ? statusLabel.READY : `▶ ${p.filmCount} films · ${p.photoCount} photos`}
          </span>
        )}
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-serif text-[38px] leading-none group-hover:text-gold">{p.name}</h3>
        <span className="text-[13px] text-muted">{p.area} · {p.handover}</span>
      </div>
      <Progress value={p.progress} ready={p.status === "READY"} />
      <p className="text-sm text-bone-2">From {aed(p.priceFrom)}</p>
    </Link>
  );
}

export function SectionIntro({ eyebrow, title, em, children }: { eyebrow?: string; title: string; em?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="flex flex-col gap-4">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="display-serif text-[clamp(44px,5.5vw,80px)]">{title}{em && <><br /><em className="text-muted">{em}</em></>}</h2>
      </div>
      {children}
    </div>
  );
}
