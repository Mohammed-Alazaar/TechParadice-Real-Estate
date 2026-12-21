import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Photo, Progress } from "@/components/site/ui";
import { getProjects } from "@/lib/queries";
import { aed, statusLabel } from "@/lib/format";

export const metadata: Metadata = {
  title: "Projects",
  description: "Off-plan and ready luxury towers in Dubai Creek Harbour, Palm Jumeirah and beyond. See live availability, floor plans and payment plans.",
  alternates: { canonical: "/projects" },
  openGraph: { title: "Projects", description: "Off-plan and ready luxury towers in Dubai Creek Harbour, Palm Jumeirah and beyond. See live availability, floor plans and payment plans.", url: "/projects" },
};

const TABS = [
  { key: "", label: "All projects" },
  { key: "building", label: "Under construction" },
  { key: "ready", label: "Ready to move in" },
];

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter = status === "building" ? "UNDER_CONSTRUCTION" : status === "ready" ? "READY" : undefined;
  const projects = await getProjects(filter);

  return (
    <>
      <SiteHeader />
      <section className="container-x flex flex-wrap items-end justify-between gap-8 pb-14 pt-24">
        <div className="flex flex-col gap-5">
          <p className="rise eyebrow">Projects · Dubai</p>
          <h1 className="rise display-serif text-[clamp(64px,10vw,150px)] leading-[0.86]">Addresses<br /><em className="text-muted">built by us.</em></h1>
        </div>
        <nav aria-label="Project status" className="flex flex-wrap gap-1.5 rounded-full border border-bone/15 p-1.5">
          {TABS.map((t) => {
            const on = (status ?? "") === t.key;
            return <Link key={t.key} href={t.key ? `/projects?status=${t.key}` : "/projects"} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center rounded-full px-5 text-[13px] font-semibold ${on ? "bg-bone text-ink" : "text-bone-2 hover:text-bone"}`}>{t.label}</Link>;
          })}
        </nav>
      </section>

      <div className="container-x flex flex-col gap-24 pb-28">
        {projects.length === 0 && <p className="text-muted">No projects here yet.</p>}
        {projects.map((p, i) => (
          <article key={p.id} className={`zoom-on-hover flex flex-wrap items-center gap-12 border-t border-bone/12 pt-12 ${i % 2 ? "flex-row-reverse" : ""}`}>
            <Link href={`/projects/${p.slug}`} className="relative min-w-0 flex-[1.5_1_520px] overflow-hidden rounded-[32px]">
              <Photo src={p.cover} alt={p.name} className="aspect-[16/10]" priority={i === 0} />
              <span className={`chip absolute left-5 top-5 ${p.status === "READY" ? "bg-bone text-ink" : "bg-ink/80 text-bone"}`}>{statusLabel[p.status]}</span>
              {p.filmCount + p.photoCount > 0 && <span className="chip absolute right-5 top-5 bg-gold text-ink">▶ {p.filmCount} films · {p.photoCount} photos</span>}
            </Link>
            <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-5">
              <span className="font-serif text-[88px] leading-[0.8] text-gold">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="font-serif text-[56px] leading-none">{p.name}</h2>
              <p className="text-sm tracking-[0.06em] text-muted uppercase">{p.area}</p>
              <p className="leading-relaxed text-bone-2">{p.tagline}</p>
              <dl className="grid grid-cols-2 gap-4 border-y border-bone/12 py-5">
                {[["Residences", `${p.totalUnits} · ${p.availableCount} available`], ["Handover", p.handover], ["Types", p.bedRange], ["From", aed(p.priceFrom)]].map(([k, v], j) => (
                  <div key={k} className="flex flex-col gap-1"><dt className="text-[11px] tracking-[0.16em] text-muted uppercase">{k}</dt><dd className={`text-xl ${j === 3 ? "text-gold" : ""}`}>{v}</dd></div>
                ))}
              </dl>
              <Progress value={p.progress} ready={p.status === "READY"} />
              <div className="flex flex-wrap gap-3">
                <Link href={`/projects/${p.slug}#pick`} className="btn-gold">Pick your home →</Link>
                <Link href={`/projects/${p.slug}`} className="btn-ghost">Explore project</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
