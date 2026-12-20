import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { FilmButton, PlayIcon } from "@/components/site/MediaGallery";
import { Photo } from "@/components/site/ui";
import { getFilms } from "@/lib/queries";
import { youtubeThumb } from "@/lib/youtube";

export const metadata: Metadata = {
  title: "Films",
  description: "Watch film tours of every Solenne Estates tower and residence in Dubai before you book a viewing.",
  alternates: { canonical: "/films" },
  openGraph: { title: "Films", description: "Watch film tours of every Solenne Estates tower and residence in Dubai before you book a viewing.", url: "/films" },
};

export default async function FilmsPage() {
  const films = (await getFilms()).filter((f) => f.youtubeId);
  return (
    <>
      <SiteHeader />
      <section className="container-x flex flex-col gap-5 pb-16 pt-24">
        <p className="rise eyebrow">Films</p>
        <h1 className="rise display-serif text-[clamp(64px,10vw,150px)] leading-[0.86]">Walk through it<br /><em className="text-muted">before you visit.</em></h1>
      </section>
      <div className="container-x grid gap-x-7 gap-y-12 pb-28 md:grid-cols-2 lg:grid-cols-3">
        {films.map((f) => {
          const owner = f.project ? { name: f.project.name, href: `/projects/${f.project.slug}` } : f.residence ? { name: f.residence.title, href: `/residences/${f.residence.slug}` } : null;
          return (
            <article key={f.id} className="flex flex-col gap-4">
              <div className="relative overflow-hidden rounded-3xl">
                <Photo src={youtubeThumb(f.youtubeId!)} alt="" className="aspect-video" />
                <FilmButton youtubeId={f.youtubeId!} label={`Play ${f.caption ?? "film"}${owner ? ` — ${owner.name}` : ""}`} className="absolute inset-0 flex items-center justify-center bg-ink/20 transition-colors hover:bg-ink/0">
                  <span className="pulse-ring flex h-16 w-16 items-center justify-center rounded-full bg-gold text-ink"><PlayIcon /></span>
                </FilmButton>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-serif text-3xl">{f.caption ?? "Film"}</h2>
                {owner && <Link href={owner.href} className="text-sm text-muted hover:text-gold">{owner.name} →</Link>}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
