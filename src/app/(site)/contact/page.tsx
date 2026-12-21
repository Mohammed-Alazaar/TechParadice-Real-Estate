import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/SiteHeader";
import { LeadForm } from "@/components/site/LeadForm";
import { getSettings } from "@/lib/db";
import { getProjects } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Contact & viewings",
  description: "Book a private viewing or speak with the Solenne Estates sales team on Sheikh Zayed Road, Dubai.",
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact & viewings", description: "Book a private viewing or speak with the Solenne Estates sales team on Sheikh Zayed Road, Dubai.", url: "/contact" },
};

export default async function ContactPage() {
  const [s, projects] = await Promise.all([getSettings(), getProjects()]);
  return (
    <>
      <SiteHeader />
      <section className="container-x grid gap-16 pb-28 pt-24 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-6">
          <p className="rise eyebrow">Contact</p>
          <h1 className="rise display-serif text-[clamp(56px,8vw,128px)] leading-[0.88]">Book a private<br /><em className="text-gold">viewing.</em></h1>
          <p className="max-w-md text-lg leading-relaxed text-bone-2">Pick a home and a time. One of our advisors will meet you there, or walk you through it on a video call.</p>
          <dl className="mt-6 flex flex-col gap-4 text-lg">
            <div><dt className="text-xs tracking-[0.14em] text-muted">OFFICE</dt><dd>{s.address}</dd></div>
            <div><dt className="text-xs tracking-[0.14em] text-muted">PHONE</dt><dd><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="hover:text-gold">{s.phone}</a></dd></div>
            <div><dt className="text-xs tracking-[0.14em] text-muted">EMAIL</dt><dd><a href={`mailto:${s.email}`} className="hover:text-gold">{s.email}</a></dd></div>
          </dl>
        </div>
        <div className="rounded-[28px] border border-bone/12 bg-panel p-8 md:p-10">
          <LeadForm interestOptions={projects.map((p) => ({ value: p.id, label: p.name }))} />
        </div>
      </section>
    </>
  );
}
