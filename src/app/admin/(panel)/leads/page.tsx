import Link from "next/link";
import { db } from "@/lib/db";
import { PageHead } from "@/components/admin/ui";
import { LeadRow } from "@/components/admin/LeadRow";
import { statusLabel } from "@/lib/format";

export const metadata = { title: "Leads" };
const STATUSES = ["NEW", "CONTACTED", "VIEWING_BOOKED", "WON", "LOST"] as const;

export default async function Leads({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const valid = STATUSES.find((s) => s === status);
  const [leads, counts] = await Promise.all([
    db.lead.findMany({
      where: {
        ...(valid ? { status: valid } : {}),
        ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }, { email: { contains: q, mode: "insensitive" } }] } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: { project: { select: { name: true, slug: true } }, residence: { select: { title: true, slug: true } } },
    }),
    db.lead.groupBy({ by: ["status"], _count: true }),
  ]);
  const total = counts.reduce((a, c) => a + c._count, 0);
  const href = (s?: string) => `/admin/leads${s ? `?status=${s}` : ""}`;

  return (
    <>
      <PageHead title="Leads" sub="Viewing requests and enquiries from the website." />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
          <Link href={href()} aria-current={!valid ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm ${!valid ? "bg-bone text-ink" : "border border-bone/15"}`}>All {total}</Link>
          {STATUSES.map((s) => (
            <Link key={s} href={href(s)} aria-current={valid === s ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm ${valid === s ? "bg-bone text-ink" : "border border-bone/15"}`}>
              {statusLabel[s]} {counts.find((c) => c.status === s)?._count ?? 0}
            </Link>
          ))}
        </nav>
        <form className="flex gap-2">
          {valid && <input type="hidden" name="status" value={valid} />}
          <input name="q" defaultValue={q} placeholder="Search name, phone, email" aria-label="Search leads" className="field h-11 w-64" />
          <button className="btn-ghost min-h-11">Search</button>
        </form>
      </div>
      <div className="flex flex-col gap-3">
        {leads.map((l) => (
          <LeadRow key={l.id} lead={{
            id: l.id, name: l.name, phone: l.phone, email: l.email, message: l.message, preferredDate: l.preferredDate, unitCode: l.unitCode, status: l.status, notes: l.notes,
            createdAt: l.createdAt.toISOString(),
            about: l.project ? { label: l.project.name, href: `/projects/${l.project.slug}` } : l.residence ? { label: l.residence.title, href: `/residences/${l.residence.slug}` } : null,
          }} />
        ))}
        {leads.length === 0 && <p className="rounded-2xl border border-bone/10 p-8 text-center text-muted">No leads match.</p>}
      </div>
    </>
  );
}
