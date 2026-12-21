"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

const TIMES = [
  { label: "Dawn", clock: "06:40", sun: ["16%", "64%"], sunC: "#FFD9A8", glow: "rgba(255,200,150,.35)", hillFar: "#5A5468", hillNear: "#3B3649", bridge: "#2C2838", water: "#4E4659", win: 0.2, ink: "#FFF6EC", stars: 0 },
  { label: "Noon", clock: "13:00", sun: ["50%", "14%"], sunC: "#FFF8E6", glow: "rgba(255,250,230,.5)", hillFar: "#C9B79A", hillNear: "#A8936F", bridge: "#33424B", water: "#3F6782", win: 0, ink: "#0F1A22", stars: 0 },
  { label: "Dusk", clock: "19:20", sun: ["60%", "62%"], sunC: "#FFB36B", glow: "rgba(255,150,90,.45)", hillFar: "#4A2F4C", hillNear: "#2C1F33", bridge: "#1A1422", water: "#4A2F45", win: 0.75, ink: "#FFF1E3", stars: 0.35 },
  { label: "Night", clock: "23:00", sun: ["68%", "16%"], sunC: "#EDE8DA", glow: "rgba(220,220,255,.18)", hillFar: "#111829", hillNear: "#0A0F1C", bridge: "#2A3350", water: "#0A1022", win: 1, ink: "#ECE6DA", stars: 1 },
];
const SKIES = [
  "linear-gradient(180deg,#2B3350 0%,#B98C8A 55%,#F2C29A 100%)",
  "linear-gradient(180deg,#4F86BA 0%,#A9C8DE 60%,#E7EAE4 100%)",
  "linear-gradient(180deg,#1E1B3A 0%,#7B3F5E 45%,#E9875B 80%,#F6C27A 100%)",
  "linear-gradient(180deg,#04060D 0%,#0E1630 60%,#1B2547 100%)",
];

export function LightHero({ projectName, projectHref }: { projectName: string; projectHref: string }) {
  const [t, setT] = useState(2);
  const [auto, setAuto] = useState(true);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (timer.current) clearInterval(timer.current);
      if (auto && !mq.matches) timer.current = setInterval(() => setT((x) => (x + 1) % 4), 5200);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => { mq.removeEventListener("change", sync); if (timer.current) clearInterval(timer.current); };
  }, [auto]);

  const p = TIMES[t];
  const stars = useMemo(() => Array.from({ length: 34 }, (_, i) => ({ x: (i * 37 + 11) % 100, y: (i * 53 + 7) % 46, z: 1 + (i % 3), d: (i % 7) * 0.4 })), []);
  const windows = Array.from({ length: 80 }, (_, i) => {
    const lit = (i * 7 + 3) % 10 < 7 ? p.win : p.win * 0.15;
    return { o: Math.max(0.06, lit), d: (79 - i) * 18, glow: lit > 0.5 };
  });

  return (
    <section className="relative h-[100svh] max-h-[900px] min-h-[620px] overflow-hidden md:min-h-[720px]" aria-label="Choose a time of day">
      {SKIES.map((bg, i) => <div key={i} className="sky-fade absolute inset-0" style={{ background: bg, opacity: t === i ? 1 : 0 }} />)}
      <div className="sky-fade absolute inset-0" style={{ opacity: p.stars }} aria-hidden="true">
        {stars.map((s, i) => <span key={i} className="flicker absolute rounded-full bg-white" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.z, height: s.z, animationDelay: `${s.d}s` }} />)}
      </div>
      <div className="sky-fade absolute -ml-[60px] -mt-[60px] h-[120px] w-[120px] rounded-full" aria-hidden="true" style={{ left: p.sun[0], top: p.sun[1], background: p.sunC, boxShadow: `0 0 120px 40px ${p.glow}` }} />

      <svg aria-hidden="true" viewBox="0 0 1440 260" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[146px] h-[150px] w-full md:bottom-[240px] md:h-[260px]">
        <path className="sky-fade" fill={p.hillFar} d="M0 160 C180 90 300 120 420 100 S700 40 860 90 S1160 60 1300 110 L1440 90 L1440 260 L0 260Z" />
        <path className="sky-fade" fill={p.hillNear} d="M0 210 C200 170 380 190 560 175 S900 150 1080 180 S1300 170 1440 160 L1440 260 L0 260Z" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 700 140" className="absolute bottom-[142px] left-[6%] h-auto w-[88%] md:bottom-[236px] md:left-[14%] md:w-[52%]">
        <g className="sky-fade" stroke={p.bridge} fill="none" strokeWidth="2">
          <path d="M0 118 L700 118" strokeWidth="5" />
          <path d="M170 10 L170 130 M530 10 L530 130" strokeWidth="7" />
          <path d="M0 110 Q170 4 170 10 M170 10 Q350 120 530 10 M530 10 Q530 4 700 110" />
        </g>
      </svg>
      <div className="sky-fade absolute inset-x-0 bottom-0 h-[150px] md:h-[244px]" style={{ backgroundColor: p.water }} aria-hidden="true">
        <span className="shimmer absolute left-[18%] top-10 h-0.5 w-44 bg-[rgba(255,236,200,.4)]" />
        <span className="shimmer absolute left-[46%] top-[70px] h-0.5 w-40 md:top-[90px] md:w-64 bg-[rgba(255,236,200,.3)] [animation-delay:1.5s]" />
        <span className="shimmer absolute left-[30%] top-[150px] hidden h-0.5 w-36 md:block bg-[rgba(255,236,200,.25)] [animation-delay:3s]" />
      </div>

      <div aria-hidden="true" className="absolute bottom-[120px] right-[7%] hidden h-[min(620px,calc(100%-260px))] w-[240px] overflow-hidden grid-cols-5 content-start gap-x-2.5 gap-y-3 border-t-[3px] border-gold bg-[#141317] px-5 py-7 opacity-30 lg:grid lg:opacity-100">
        {windows.map((w, i) => <span key={i} className="sky-fade h-[21px] bg-[#FFD08A]" style={{ opacity: w.o, transitionDelay: `${w.d}ms`, boxShadow: w.glow ? "0 0 14px rgba(255,200,120,.6)" : "none" }} />)}
      </div>

      <div className="container-x relative h-full">
        <div className="absolute top-24 max-w-[960px] space-y-4 pr-5 md:top-32 md:space-y-6">
          <p className="rise sky-fade text-[11px] uppercase tracking-[0.2em] opacity-80 md:text-[13px] md:tracking-[0.26em]" style={{ color: p.ink }}>{p.clock} {p.label} · {projectName}, floor 9</p>
          <h1 className="rise rise-2 sky-fade display-serif text-[clamp(46px,8.4vw,128px)] leading-[0.9]" style={{ color: p.ink }}>Live in the light<br /><em>you choose.</em></h1>
          <p className="rise rise-3 sky-fade max-w-[420px] text-[15px] leading-relaxed opacity-85 md:text-[17px]" style={{ color: p.ink }}>We film every home at dawn, noon, dusk and night. Pick an hour and watch the view change before you visit.</p>
          <Link href={projectHref} className="rise rise-3 btn-gold">Pick your home →</Link>
        </div>
        <div className="absolute inset-x-5 bottom-6 flex items-center justify-between gap-4 md:inset-x-12 md:bottom-9 lg:inset-x-[72px]">
          <div role="group" aria-label="Time of day" className="grid w-full grid-cols-4 gap-1 rounded-full bg-ink/60 p-1 backdrop-blur-xl md:flex md:w-auto md:gap-1.5 md:p-1.5">
            {TIMES.map((x, i) => (
              <button key={x.label} aria-pressed={t === i} onClick={() => { setAuto(false); setT(i); }}
                className={`flex min-h-11 flex-col items-center justify-center rounded-full px-1 text-[13px] font-semibold leading-tight transition-colors md:flex-row md:gap-1 md:px-4 md:text-sm ${t === i ? "bg-gold text-ink" : "text-bone hover:text-gold"}`}>
                <span className="text-[10px] opacity-70 md:text-[11px]">{x.clock}</span><span>{x.label}</span>
              </button>
            ))}
          </div>
          <span className="hidden rounded-full bg-ink/60 px-4 py-2.5 text-[13px] text-bone md:inline" aria-live="polite">{auto ? "Cycling through the day…" : `Viewing at ${p.clock}`}</span>
        </div>
      </div>
    </section>
  );
}
