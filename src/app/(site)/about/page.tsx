import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata: Metadata = {
  title: "About",
  description: "Solenne Estates designs, builds and hands over its own luxury residences in Dubai. Meet the developer behind the homes.",
  alternates: { canonical: "/about" },
  openGraph: { title: "About", description: "Solenne Estates designs, builds and hands over its own luxury residences in Dubai. Meet the developer behind the homes.", url: "/about" },
};

const steps = [
  ["Land", "We only buy plots we would live on: water, light, and a short walk to something good."],
  ["Design", "Every floor plan is drawn around windows first. Corner rooms, deep terraces, real daylight."],
  ["Build", "Our own site teams, our own schedule. Progress photos and films go up every month."],
  ["Hand over", "Keys on the date we promised, with a twelve-month care visit after you move in."],
];

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <section className="container-x flex flex-col gap-5 pb-20 pt-24">
        <p className="rise eyebrow">About Solenne</p>
        <h1 className="rise display-serif max-w-5xl text-[clamp(56px,9vw,140px)] leading-[0.86]">We build slowly,<br /><em className="text-muted">and hand over on time.</em></h1>
      </section>
      <section className="container-x grid gap-12 border-t border-bone/10 py-24 lg:grid-cols-2">
        <p className="font-serif text-[clamp(30px,3vw,44px)] leading-tight">Solenne is a Dubai developer that designs, builds and sells its own homes. No middlemen between the people who draw the plans and the people who live in them.</p>
        <p className="text-lg leading-relaxed text-bone-2">Since 2009 we have finished 23 projects and handed over 1,240 homes. We keep our portfolio small on purpose, so the same team can follow each building from the first sketch to the last key.</p>
      </section>
      <section className="container-x grid gap-8 pb-24 md:grid-cols-2 lg:grid-cols-4">
        {steps.map(([t, d], i) => (
          <div key={t} className="flex flex-col gap-4 border-t-[3px] border-gold pt-6">
            <span className="font-serif text-6xl text-gold">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="font-serif text-4xl">{t}</h2>
            <p className="text-bone-2">{d}</p>
          </div>
        ))}
      </section>
      <section className="border-y border-bone/10 py-24">
        <div className="container-x grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {[["17", "years building in Dubai"], ["1,240", "homes handed over"], ["23", "completed projects"], ["0", "late handovers"]].map(([n, l], i) => (
            <div key={l} className="flex flex-col gap-2"><span className={`font-serif text-8xl leading-none ${i === 3 ? "text-gold" : ""}`}>{n}</span><span className="text-sm text-muted">{l}</span></div>
          ))}
        </div>
      </section>
      <section className="container-x flex flex-wrap items-center justify-between gap-8 py-24">
        <h2 className="display-serif text-[clamp(44px,6vw,88px)]">See what we&apos;re<br /><em className="text-muted">building now.</em></h2>
        <Link href="/projects" className="btn-gold h-14 px-8">View projects →</Link>
      </section>
    </>
  );
}
