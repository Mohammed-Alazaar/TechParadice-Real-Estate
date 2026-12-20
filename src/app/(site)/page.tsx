import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { LightHero } from "@/components/site/LightHero";
import { FilmButton, PlayIcon } from "@/components/site/MediaGallery";
import { LeadForm } from "@/components/site/LeadForm";
import { Photo, ProjectCard, SectionIntro } from "@/components/site/ui";
import { getProjects, getResidences } from "@/lib/queries";
import { getSettings } from "@/lib/db";
import { aed } from "@/lib/format";
import { youtubeThumb } from "@/lib/youtube";

export default async function HomePage() {
  const [projects, residences, settings] = await Promise.all([getProjects(), getResidences(), getSettings()]);
  const lead = projects[0];
  const areas = Array.from(new Set([...projects.map((p) => p.area), ...residences.map((r) => r.area)]));
  const featured = residences.filter((r) => r.featured).slice(0, 4);
  const filmId = settings.heroFilmId || lead?.filmId;
  const words = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  const count = words[projects.length] ?? "Our";

  return (
    <>
      <SiteHeader overlay />
      <LightHero projectName={lead?.name ?? "Our tower"} projectHref={lead ? `/projects/${lead.slug}#pick` : "/projects"} />

      <div aria-hidden="true" className="overflow-hidden border-b border-bone/10 py-9">
        <div className="marquee gap-12 whitespace-nowrap font-serif text-7xl leading-none md:text-8xl">
          {[0, 1].map((k) => areas.map((a, i) => (
            <span key={`${k}-${a}`} className="flex items-center gap-12"><span className={i % 2 ? "" : "outline-text"}>{a}</span><span className="text-gold">✦</span></span>
          )))}
        </div>
      </div>

      <section className="py-28">
        <div className="container-x flex flex-col gap-11">
          <SectionIntro eyebrow="01 — Projects" title={`${count} addresses.`} em="One standard.">
            <Link href="/projects" className="text-sm font-semibold text-gold hover:text-bone">All projects →</Link>
          </SectionIntro>
        </div>
        <div className="container-x mt-11 flex snap-x snap-mandatory scroll-pl-5 gap-7 overflow-x-auto pb-3 md:scroll-pl-12 lg:scroll-pl-[72px]">
          {projects.map((p, i) => <ProjectCard key={p.id} p={p} index={i} />)}
        </div>
      </section>

      <section className="bg-bone py-28 text-ink">
        <div className="container-x flex flex-col gap-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex flex-col gap-4">
              <p className="text-xs uppercase tracking-[0.24em] text-[#7A6233]">02 — Signature residences</p>
              <h2 className="display-serif text-[clamp(44px,5.5vw,80px)]">Single homes,<br /><em>shown one at a time.</em></h2>
            </div>
            <Link href="/residences" className="border-b border-ink pb-1 text-sm font-semibold">All residences →</Link>
          </div>
          {featured.length > 0 && (
            <div className="grid gap-7 lg:grid-cols-[2fr_1fr]">
              <Link href={`/residences/${featured[0].slug}`} className="zoom-on-hover flex flex-col gap-4">
                <div className="relative overflow-hidden rounded-3xl">
                  <Photo src={featured[0].cover} alt={featured[0].title} className="aspect-[16/10]" />
                  <span className="chip absolute bottom-4 left-4 bg-ink/80 text-bone">{featured[0].media.length - featured[0].filmCount} photos · {featured[0].filmCount} films</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="font-serif text-4xl">{featured[0].title}, {featured[0].area}</h3>
                  <span className="text-xl font-semibold">{aed(featured[0].price)}</span>
                </div>
                <p className="text-sm text-[#4E4A40]">{featured[0].bedrooms} bedrooms · {featured[0].size} m²{featured[0].plot ? ` · plot ${featured[0].plot} m²` : ""}</p>
              </Link>
              <div className="flex flex-col gap-7">
                {featured.slice(1).map((r) => (
                  <Link key={r.id} href={`/residences/${r.slug}`} className="zoom-on-hover flex items-center gap-5">
                    <Photo src={r.cover} alt={r.title} className="h-[150px] w-[150px] shrink-0 rounded-2xl" />
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-serif text-[26px] leading-tight">{r.title}</h3>
                      <span className="text-[13px] text-[#4E4A40]">{r.bedrooms} bed · {r.size} m² · {r.area}</span>
                      <span className="font-semibold">{aed(r.price)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {filmId && (
        <section className="py-28">
          <div className="container-x flex flex-col items-center gap-8 text-center">
            <p className="eyebrow">03 — The film</p>
            <h2 className="display-serif max-w-4xl text-[clamp(44px,6vw,96px)]">Walk through it<br /><em>before the first stone.</em></h2>
            <div className="relative w-full overflow-hidden rounded-[32px] bg-black py-[4%]">
              <Photo src={youtubeThumb(filmId)} alt="" className="aspect-[21/9] opacity-80" />
              <FilmButton youtubeId={filmId} label="Play the film" className="pulse-ring absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold text-ink">
                <PlayIcon size={34} />
              </FilmButton>
            </div>
            <Link href="/films" className="text-sm text-muted hover:text-gold">See every film →</Link>
          </div>
        </section>
      )}

      <section className="border-y border-bone/10 py-24">
        <div className="container-x grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {[["17", "years building in Dubai"], ["1,240", "homes handed over"], ["23", "completed projects"], ["0", "late handovers"]].map(([n, l], i) => (
            <div key={l} className="flex flex-col gap-2"><span className={`font-serif text-8xl leading-none ${i === 3 ? "text-gold" : ""}`}>{n}</span><span className="text-sm text-muted">{l}</span></div>
          ))}
        </div>
      </section>

      <section id="contact" className="bg-gold py-28 text-ink">
        <div className="container-x grid items-end gap-14 lg:grid-cols-2">
          <h2 className="display-serif text-[clamp(56px,8vw,128px)] leading-[0.88]">Come see it<br /><em>at golden hour.</em></h2>
          <LeadForm light compact cta="Book a sunset viewing →" interestOptions={projects.map((p) => ({ value: p.id, label: p.name }))} />
        </div>
      </section>
    </>
  );
}
