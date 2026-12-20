import Link from "next/link";
import { getSettings } from "@/lib/db";

export async function SiteFooter() {
  const s = await getSettings();
  const social = [
    { href: s.instagram, label: "Instagram" },
    { href: s.youtube, label: "YouTube" },
    { href: s.linkedin, label: "LinkedIn" },
  ].filter((x) => x.href);
  return (
    <footer className="border-t border-bone/10 pt-16 pb-10">
      <div className="container-x flex flex-col gap-12">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <span className="font-serif text-[clamp(90px,18vw,280px)] leading-[0.75] text-[#2c2a25]" aria-hidden="true">Solenne.</span>
          <div className="flex flex-wrap gap-14 text-sm">
            <div className="flex flex-col gap-3">
              <span className="text-xs tracking-[0.14em] text-muted">EXPLORE</span>
              <Link href="/projects" className="hover:text-gold">Projects</Link>
              <Link href="/residences" className="hover:text-gold">Residences</Link>
              <Link href="/films" className="hover:text-gold">Films</Link>
            </div>
            <div className="flex flex-col gap-3">
              <span className="text-xs tracking-[0.14em] text-muted">COMPANY</span>
              <Link href="/about" className="hover:text-gold">About</Link>
              <Link href="/contact" className="hover:text-gold">Contact</Link>
            </div>
            {social.length > 0 && (
              <div className="flex flex-col gap-3">
                <span className="text-xs tracking-[0.14em] text-muted">FOLLOW</span>
                {social.map((x) => <a key={x.label} href={x.href} target="_blank" rel="noreferrer" className="hover:text-gold">{x.label}</a>)}
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-4 text-xs text-muted">
          <span>{s.address} · {s.phone} · {s.email}</span>
          <span>© {new Date().getFullYear()} {s.companyName} — fictional company, portfolio template</span>
        </div>
      </div>
    </footer>
  );
}
