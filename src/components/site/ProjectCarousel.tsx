"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Horizontal row of project cards without a visible scrollbar.
 * Prev/next arrows fade in while the mouse is over the parent section (it must carry `group/projects`)
 * and fade out when it leaves. Touch devices keep swiping, since they have no hover.
 */
export function ProjectCarousel({ children }: { children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", update); ro.disconnect(); };
  }, [update]);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = card ? card.offsetWidth + gap : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const arrow = "pointer-events-none absolute top-[38%] z-10 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-ink/70 text-bone opacity-0 shadow-lg backdrop-blur transition-all duration-300 hover:bg-gold hover:text-ink focus-visible:pointer-events-auto focus-visible:opacity-100 disabled:!pointer-events-none disabled:!opacity-0 md:flex group-hover/projects:pointer-events-auto group-hover/projects:opacity-100";

  return (
    <div className="relative">
      <div ref={track} className="container-x mt-11 flex snap-x snap-mandatory scroll-pl-5 gap-7 overflow-x-auto [scrollbar-width:none] md:scroll-pl-12 lg:scroll-pl-[72px] [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
      <button type="button" aria-label="Previous projects" disabled={!canPrev} onClick={() => go(-1)} className={`${arrow} left-4 lg:left-8`}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <button type="button" aria-label="Next projects" disabled={!canNext} onClick={() => go(1)} className={`${arrow} right-4 lg:right-8`}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
      </button>
    </div>
  );
}
