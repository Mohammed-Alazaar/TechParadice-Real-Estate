import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd, breadcrumbs } from "@/components/seo/JsonLd";
import { SITE_URL, abs } from "@/lib/site";
import { SiteHeader } from "@/components/site/SiteHeader";
import { MediaGallery } from "@/components/site/MediaGallery";
import { PickYourHome } from "@/components/site/PickYourHome";
import { LeadForm } from "@/components/site/LeadForm";
import { Photo } from "@/components/site/ui";
import { getProject } from "@/lib/queries";
import { aed, statusLabel } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  if (!p) return {};
  const url = `/projects/${p.slug}`;
  const title = `${p.name}, ${p.area}`;
  const images = p.cover ? [{ url: p.cover, alt: p.name }] : undefined;
  return {
    title,
    description: p.tagline,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description: p.tagline, url, images },
    twitter: { card: "summary_large_image", title, description: p.tagline, images: p.cover ? [p.cover] : undefined },
  };
}

export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const nearby = (p.nearby as { place: string; time: string }[]) ?? [];
  const plan = (p.paymentPlan as { pct: number; label: string }[]) ?? [];
  const tones = ["#E2B877", "#A88A55", "#6E5D3D", "#ECE6DA"];
  const url = abs(`/projects/${p.slug}`);
  const prices = p.units.map((u) => u.price).filter((n) => n > 0);
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "ApartmentComplex",
      "@id": `${url}#complex`,
      name: p.name,
      description: p.description,
      url,
      image: p.media.filter((m) => m.kind === "IMAGE").map((m) => m.url),
      address: { "@type": "PostalAddress", addressLocality: p.area, addressRegion: "Dubai", addressCountry: "AE" },
      numberOfAccommodationUnits: p.totalUnits,
      numberOfAvailableAccommodationUnits: p.availableCount,
      amenityFeature: p.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
      containedInPlace: { "@type": "Place", name: p.area },
    },
    ...(prices.length ? [{
      "@context": "https://schema.org",
      "@type": "RealEstateListing",
      name: `${p.name}: homes for sale`,
      url,
      description: p.tagline,
      datePosted: new Date(p.createdAt).toISOString().slice(0, 10),
      about: { "@id": `${url}#complex` },
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: "AED",
        lowPrice: Math.min(...prices),
        highPrice: Math.max(...prices),
        offerCount: p.availableCount,
        availability: p.availableCount ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
        seller: { "@id": `${SITE_URL}/#organization` },
      },
    }] : []),
    breadcrumbs([{ name: "Home", url: `${SITE_URL}/` }, { name: "Projects", url: abs("/projects") }, { name: p.name, url }]),
  ];

  return (
    <>
      <JsonLd data={schema} />
      <SiteHeader />
      <section className="relative h-[720px] overflow-hidden">
        <Photo src={p.cover} alt={p.name} className="absolute inset-0" priority />
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
        <div className="container-x absolute inset-x-0 bottom-11 flex flex-col gap-6">
          <p className="rise text-[13px] text-bone-2"><Link href="/projects" className="hover:text-gold">Projects</Link>  /  {p.name}</p>
          <h1 className="rise display-serif text-[clamp(64px,11vw,168px)] leading-[0.85]">{p.name}</h1>
          <div className="flex flex-wrap gap-x-12 gap-y-3 border-t border-bone/20 pt-6 text-[15px]">
            {[["Location", p.area], ["Status", statusLabel[p.status]], ["Floors", p.floors], ["Residences", p.totalUnits], ["Handover", p.handover]].map(([k, v]) => <span key={k}><span className="text-muted">{k} </span>{v}</span>)}
            <span><span className="text-muted">From </span><span className="text-gold">{aed(p.priceFrom)}</span></span>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-12 py-24 lg:grid-cols-[1fr_1fr]">
        <p className="font-serif text-[clamp(32px,3.4vw,48px)] leading-tight">{p.tagline}</p>
        <div className="flex flex-col gap-8">
          <p className="text-lg leading-relaxed text-bone-2">{p.description}</p>
          {p.amenities.length > 0 && (
            <ul className="flex flex-wrap gap-2">{p.amenities.map((a) => <li key={a} className="rounded-full border border-bone/15 px-4 py-2 text-sm">{a}</li>)}</ul>
          )}
          {p.status !== "READY" && (
            <div className="flex flex-col gap-2"><div className="flex justify-between text-xs text-muted"><span>Construction progress</span><span>{p.progress}%</span></div><div className="h-1 bg-bone/12"><div className="h-1 bg-gold" style={{ width: `${p.progress}%` }} /></div></div>
          )}
        </div>
      </section>

      <section className="container-x pb-24">
        <MediaGallery title="Photos & films" items={p.media.map((m) => ({ id: m.id, kind: m.kind, url: m.url, youtubeId: m.youtubeId, caption: m.caption }))} />
      </section>

      <section id="pick" className="scroll-mt-6 border-t border-bone/10 bg-ink-2">
        <div className="container-x py-24">
          <PickYourHome projectId={p.id} floors={p.floors} filmId={p.filmId} units={p.units.map((u) => ({ id: u.id, floor: u.floor, slot: u.slot, code: u.code, bedrooms: u.bedrooms, size: u.size, view: u.view, price: u.price, status: u.status }))} />
        </div>
      </section>

      <section className="container-x grid gap-14 py-24 lg:grid-cols-2">
        <div className="flex flex-col gap-7">
          {plan.length > 0 && (
            <>
              <h2 className="display-serif text-[clamp(40px,5vw,64px)]">Payment plan</h2>
              <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${plan.length}, minmax(0,1fr))` }}>
                {plan.map((s, i) => (
                  <div key={i} className="flex flex-col gap-2.5 border-t-[3px] pt-4" style={{ borderColor: tones[i % tones.length] }}>
                    <span className="font-serif text-5xl leading-none">{s.pct}%</span><span className="text-[13px] text-muted">{s.label}</span>
                  </div>
                ))}
              </div>
            </>
          )}
          {nearby.length > 0 && (
            <>
              <h2 className="display-serif mt-6 text-[clamp(40px,5vw,64px)]">Around you</h2>
              <ul>{nearby.map((n) => <li key={n.place} className="flex justify-between border-b border-bone/12 py-4"><span>{n.place}</span><span className="text-muted">{n.time}</span></li>)}</ul>
            </>
          )}
        </div>
        <div className="flex flex-col gap-6 rounded-[28px] bg-panel p-8 md:p-10">
          <h2 className="font-serif text-5xl leading-none">Visit {p.name}</h2>
          <p className="text-bone-2">Tell us when suits you. We&apos;ll meet you on site or walk you through it on a video call.</p>
          <LeadForm projectId={p.id} />
        </div>
      </section>

      <section className="bg-gold py-24 text-ink">
        <div className="container-x flex flex-wrap items-center justify-between gap-8">
          <h2 className="display-serif text-[clamp(48px,7vw,104px)] leading-[0.9]">Found your floor?<br /><em>Come stand on it.</em></h2>
          <a href="#pick" className="btn-dark h-16 px-8">Back to the floor plan ↑</a>
        </div>
      </section>
    </>
  );
}
