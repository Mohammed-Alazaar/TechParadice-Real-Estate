import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd, breadcrumbs } from "@/components/seo/JsonLd";
import { SITE_URL, abs } from "@/lib/site";
import { SiteHeader } from "@/components/site/SiteHeader";
import { MediaGallery } from "@/components/site/MediaGallery";
import { LeadForm } from "@/components/site/LeadForm";
import { MortgageCalculator } from "@/components/site/MortgageCalculator";
import { Photo } from "@/components/site/ui";
import { getResidence } from "@/lib/queries";
import { aed, statusLabel } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await getResidence((await params).slug);
  if (!r) return {};
  const url = `/residences/${r.slug}`;
  const cover = r.media.find((m) => m.kind === "IMAGE")?.url;
  const title = `${r.title}, ${r.area}`;
  const description = r.description.length > 160 ? `${r.description.slice(0, 157)}...` : r.description;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, images: cover ? [{ url: cover, alt: r.title }] : undefined },
    twitter: { card: "summary_large_image", title, description, images: cover ? [cover] : undefined },
  };
}

export default async function ResidencePage({ params }: Props) {
  const r = await getResidence((await params).slug);
  if (!r) notFound();
  const cover = r.media.find((m) => m.kind === "IMAGE")?.url ?? null;
  const url = abs(`/residences/${r.slug}`);
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "RealEstateListing",
      name: r.title,
      description: r.description,
      url,
      image: r.media.filter((m) => m.kind === "IMAGE").map((m) => m.url),
      datePosted: new Date(r.createdAt).toISOString().slice(0, 10),
      about: {
        "@type": r.plot ? "SingleFamilyResidence" : "Accommodation",
        name: r.title,
        numberOfBedrooms: r.bedrooms,
        numberOfBathroomsTotal: r.bathrooms,
        floorSize: { "@type": "QuantitativeValue", value: r.size, unitCode: "MTK" },
        address: { "@type": "PostalAddress", addressLocality: r.area, addressRegion: "Dubai", addressCountry: "AE" },
        amenityFeature: r.features.map((f) => ({ "@type": "LocationFeatureSpecification", name: f, value: true })),
      },
      offers: {
        "@type": "Offer",
        price: r.price,
        priceCurrency: "AED",
        availability: r.status === "AVAILABLE" ? "https://schema.org/InStock" : r.status === "RESERVED" ? "https://schema.org/LimitedAvailability" : "https://schema.org/SoldOut",
        seller: { "@id": `${SITE_URL}/#organization` },
      },
    },
    breadcrumbs([{ name: "Home", url: `${SITE_URL}/` }, { name: "Residences", url: abs("/residences") }, { name: r.title, url }]),
  ];
  return (
    <>
      <JsonLd data={schema} />
      <SiteHeader />
      <section className="relative h-[680px] overflow-hidden">
        <Photo src={cover} alt={r.title} className="absolute inset-0" priority />
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
        <div className="container-x absolute inset-x-0 bottom-11 flex flex-col gap-6">
          <p className="text-[13px] text-bone-2"><Link href="/residences" className="hover:text-gold">Residences</Link>  /  {r.title}</p>
          <h1 className="rise display-serif text-[clamp(56px,9vw,140px)] leading-[0.86]">{r.title}</h1>
          <div className="flex flex-wrap gap-x-12 gap-y-3 border-t border-bone/20 pt-6 text-[15px]">
            {[["Area", r.area], ["Bedrooms", r.bedrooms], ["Baths", r.bathrooms], ["Size", `${r.size} m²`], ...(r.plot ? [["Plot", `${r.plot} m²`]] : []), ["Status", statusLabel[r.status]]].map(([k, v]) => <span key={String(k)}><span className="text-muted">{k} </span>{v}</span>)}
            <span className="text-gold">{r.status === "SOLD" ? "Sold" : aed(r.price)}</span>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-12 py-24 lg:grid-cols-2">
        <p className="font-serif text-[clamp(32px,3.4vw,48px)] leading-tight">{r.description}</p>
        <ul className="flex flex-wrap content-start gap-2">{r.features.map((f) => <li key={f} className="rounded-full border border-bone/15 px-4 py-2 text-sm">{f}</li>)}</ul>
      </section>

      <section className="container-x pb-24">
        <MediaGallery title="Photos & films" items={r.media.map((m) => ({ id: m.id, kind: m.kind, url: m.url, youtubeId: m.youtubeId, caption: m.caption }))} />
      </section>

      <section className="container-x grid gap-8 pb-28 lg:grid-cols-2">
        <MortgageCalculator price={r.price} />
        <div className="flex flex-col gap-6 rounded-[28px] bg-panel p-8 md:p-10">
          <h2 className="font-serif text-5xl leading-none">{r.status === "SOLD" ? "Hear about similar homes" : "Book a private viewing"}</h2>
          <LeadForm residenceId={r.id} cta={r.status === "SOLD" ? "Keep me posted" : "Request a viewing"} />
        </div>
      </section>
    </>
  );
}
