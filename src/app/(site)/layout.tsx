import { SiteFooter } from "@/components/site/SiteFooter";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSettings } from "@/lib/db";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, abs } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const sameAs = [s.instagram, s.youtube, s.linkedin].filter((u) => /^https?:\/\/[^/]+\/.+/.test(u ?? ""));
  const org = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": `${SITE_URL}/#organization`,
    name: s.companyName || SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    logo: abs("/icon.svg"),
    image: abs("/opengraph-image"),
    telephone: s.phone,
    email: s.email,
    address: { "@type": "PostalAddress", streetAddress: s.address, addressLocality: "Dubai", addressCountry: "AE" },
    areaServed: { "@type": "City", name: "Dubai" },
    ...(sameAs.length ? { sameAs } : {}),
  };
  const site = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "en",
  };
  return (
    <>
      <JsonLd data={[org, site]} />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
