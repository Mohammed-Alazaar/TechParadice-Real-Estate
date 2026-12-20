"use client";

import { useCallback, useEffect, useState } from "react";
import { youtubeEmbed, youtubeThumb } from "@/lib/youtube";

export type GalleryItem = { id: string; kind: "IMAGE" | "YOUTUBE"; url: string; youtubeId: string | null; caption: string | null };

export function mediaSrc(m: GalleryItem) {
  return m.kind === "YOUTUBE" && m.youtubeId ? youtubeThumb(m.youtubeId) : m.url;
}

function PlayIcon({ size = 22 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>;
}

/** Photos and YouTube films in one grid. Click opens a lightbox: films play inline, photos step with arrow keys. */
export function MediaGallery({ items, title }: { items: GalleryItem[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [filter, setFilter] = useState<"ALL" | "IMAGE" | "YOUTUBE">("ALL");
  const shown = items.filter((m) => filter === "ALL" || m.kind === filter);
  const photos = items.filter((m) => m.kind === "IMAGE").length;
  const films = items.length - photos;

  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + shown.length) % shown.length)), [shown.length]);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, step]);

  if (!items.length) return null;
  const visible = shown.slice(0, 5);
  const rest = shown.length - visible.length;
  const current = open !== null ? shown[open] : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="display-serif text-[clamp(40px,5vw,64px)]">{title}</h2>
        <div role="group" aria-label="Filter gallery" className="flex gap-1.5 rounded-full border border-bone/15 p-1.5">
          {([["ALL", `All ${items.length}`], ["IMAGE", `Photos ${photos}`], ["YOUTUBE", `Films ${films}`]] as const).map(([k, label]) => (
            <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)} className={`min-h-10 rounded-full px-4 text-[13px] font-semibold ${filter === k ? "bg-bone text-ink" : "text-bone-2 hover:text-bone"}`}>{label}</button>
          ))}
        </div>
      </div>
      <div className="grid auto-rows-[160px] grid-cols-2 gap-3.5 md:auto-rows-[220px] md:grid-cols-4">
        {visible.map((m, i) => (
          <button key={m.id} onClick={() => setOpen(i)} aria-label={`${m.kind === "YOUTUBE" ? "Play film" : "Open photo"}: ${m.caption ?? ""}`}
            className={`img-tile zoom-on-hover group rounded-3xl text-left ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaSrc(m)} alt={m.caption ?? ""} loading="lazy" />
            <span className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent opacity-70" />
            {m.kind === "YOUTUBE" && (
              <>
                <span className={`pulse-ring absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold text-ink ${i === 0 ? "h-20 w-20" : "h-12 w-12"}`}><PlayIcon size={i === 0 ? 26 : 16} /></span>
                <span className="chip absolute left-4 top-4 bg-ink/80 text-bone">▶ Film · YouTube</span>
              </>
            )}
            {m.caption && <span className="absolute bottom-4 left-4 text-xs uppercase tracking-[0.1em] text-bone">{m.caption}</span>}
            {i === visible.length - 1 && rest > 0 && (
              <span className="absolute inset-0 flex flex-col items-center justify-center bg-ink/70 font-serif text-5xl">+{rest}<span className="font-sans text-xs text-muted">View all</span></span>
            )}
          </button>
        ))}
      </div>

      {current && (
        <div role="dialog" aria-modal="true" aria-label={current.caption ?? "Gallery"} className="fixed inset-0 z-50 flex flex-col bg-ink/95 backdrop-blur" onClick={() => setOpen(null)}>
          <div className="flex items-center justify-between p-5 text-sm text-muted">
            <span>{(open ?? 0) + 1} / {shown.length} · {current.caption}</span>
            <button className="flex h-11 w-11 items-center justify-center rounded-full border border-bone/20 text-bone" aria-label="Close" onClick={() => setOpen(null)}>✕</button>
          </div>
          <div className="relative flex flex-1 items-center justify-center px-4 pb-8 md:px-24" onClick={(e) => e.stopPropagation()}>
            {current.kind === "YOUTUBE" && current.youtubeId ? (
              <iframe key={current.id} className="aspect-video w-full max-w-6xl rounded-2xl" src={youtubeEmbed(current.youtubeId)} title={current.caption ?? "Film"} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={current.id} src={current.url} alt={current.caption ?? ""} className="swap-in max-h-[80vh] max-w-full rounded-2xl object-contain" />
            )}
            {shown.length > 1 && (
              <>
                <button aria-label="Previous" onClick={() => step(-1)} className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-panel text-xl md:left-8">‹</button>
                <button aria-label="Next" onClick={() => step(1)} className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-panel text-xl md:right-8">›</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** A single film button that opens a YouTube player overlay. */
/**
 * A film's poster as a real image that fills a 16:9 frame edge to edge.
 * Uses YouTube's HD frame when the video has one, otherwise the standard thumbnail
 * (whose built-in black bars fall outside the 16:9 crop, so they never show).
 */
export function FilmPoster({ youtubeId, alt = "", className = "" }: { youtubeId: string; alt?: string; className?: string }) {
  const hd = `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`;
  const [src, setSrc] = useState(hd);
  useEffect(() => setSrc(hd), [hd]);
  const fallback = () => { if (src !== youtubeThumb(youtubeId)) setSrc(youtubeThumb(youtubeId)); };
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" onError={fallback}
      // YouTube serves a 120px grey placeholder (not an error) when there is no HD frame.
      onLoad={(e) => { if (e.currentTarget.naturalWidth <= 120) fallback(); }}
      className={`block aspect-video w-full object-cover ${className}`} />
  );
}

export function FilmButton({ youtubeId, label, className, children }: { youtubeId: string; label: string; className?: string; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <button onClick={() => setOpen(true)} aria-label={label} className={className}>{children ?? <PlayIcon />}</button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 p-4" onClick={() => setOpen(false)}>
          <button className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-bone/20" aria-label="Close">✕</button>
          <iframe className="aspect-video w-full max-w-6xl rounded-2xl" src={youtubeEmbed(youtubeId)} title={label} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </>
  );
}

export { PlayIcon };
