import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Photo } from "@/components/site/ui";
import { getResidences } from "@/lib/queries";
import { aed, statusLabel } from "@/lib/format";

export const metadata: Metadata = {
  title: "Residences",
  description: "Villas, penthouses and signature homes for sale in Dubai, each with a full photo and film tour and a mortgage calculator.",
  alternates: { canonical: "/residences" },
  openGraph: { title: "Residences", description: "Villas, penthouses and signature homes for sale in Dubai, each with a full photo and film tour and a mortgage calculator.", url: "/residences" },
};

export default async function ResidencesPage() {
  const list = await getResidences();
  return (
    <>
      <SiteHeader />
      <section className="container-x flex flex-col gap-5 pb-16 pt-24">
        <p className="rise eyebrow">Signature residences</p>
        <h1 className="rise display-serif text-[clamp(64px,10vw,150px)] leading-[0.86]">Single homes,<br /><em className="text-muted">one at a time.</em></h1>
      </section>
      <div className="container-x grid gap-x-8 gap-y-16 pb-28 md:grid-cols-2">
        {list.map((r, i) => (
          <Link key={r.id} href={`/residences/${r.slug}`} className={`zoom-on-hover group flex flex-col gap-4 ${i % 3 === 0 ? "md:col-span-2" : ""}`}>
            <div className="relative overflow-hidden rounded-[28px]">
              <Photo src={r.cover} alt={r.title} className={i % 3 === 0 ? "aspect-[21/9]" : "aspect-[4/3]"} priority={i === 0} />
              <span className={`chip absolute left-5 top-5 ${r.status === "AVAILABLE" ? "bg-ink/80 text-bone" : "bg-gold text-ink"}`}>{statusLabel[r.status]}</span>
              <span className="chip absolute right-5 top-5 bg-ink/80 text-bone">{r.media.length - r.filmCount} photos{r.filmCount ? ` · ▶ ${r.filmCount}` : ""}</span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-serif text-[40px] leading-none group-hover:text-gold">{r.title}</h2>
              <span className="text-xl">{r.status === "SOLD" ? "Sold" : aed(r.price)}</span>
            </div>
            <p className="text-sm text-muted">{r.area} · {r.bedrooms} bedrooms · {r.bathrooms} baths · {r.size} m²{r.plot ? ` · plot ${r.plot} m²` : ""}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
