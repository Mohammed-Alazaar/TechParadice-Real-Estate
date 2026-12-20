import Link from "next/link";

const links = [
  { href: "/projects", label: "Projects" },
  { href: "/residences", label: "Residences" },
  { href: "/films", label: "Films" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  return (
    <header className={`${overlay ? "absolute inset-x-0 top-0 z-30" : "border-b border-bone/10"} `}>
      <div className="container-x flex items-center justify-between gap-6 py-6">
        <Link href="/" className="font-serif text-[32px] leading-none text-bone" aria-label="Solenne Estates home">
          Solenne<span className="text-gold">.</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 text-sm tracking-wide md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-bone/90 transition-colors hover:text-gold">{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/contact" className="btn-dark hidden min-h-11 border border-bone/15 sm:inline-flex">Private viewing</Link>
          <details className="relative md:hidden">
            <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full bg-ink/70 [&::-webkit-details-marker]:hidden" aria-label="Open menu">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </summary>
            <nav aria-label="Mobile" className="absolute right-0 mt-3 flex w-56 flex-col rounded-2xl border border-bone/10 bg-panel p-3 shadow-2xl">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="rounded-xl px-4 py-3 hover:bg-panel-2">{l.label}</Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
