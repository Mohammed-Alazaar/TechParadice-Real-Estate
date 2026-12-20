import Link from "next/link";
import { db } from "@/lib/db";
import { PageHead, Card, Stat, Badge } from "@/components/admin/ui";
import { aed, statusLabel } from "@/lib/format";

export default async function Overview() {
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);
  const [newLeads, weekLeads, projects, units, residences, media, recent] = await Promise.all([
    db.lead.count({ where: { status: "NEW" } }),
    db.lead.count({ where: { createdAt: { gte: weekAgo } } }),
    db.project.findMany({ orderBy: { sort: "asc" }, include: { units: { select: { status: true, price: true } } } }),
    db.unit.groupBy({ by: ["status"], _count: true }),
    db.residence.count(),
    db.media.groupBy({ by: ["kind"], _count: true }),
    db.lead.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { project: { select: { name: true } }, residence: { select: { title: true } } } }),
  ]);
  const count = (s: string) => units.find((u) => u.status === s)?._count ?? 0;
  const total = units.reduce((a, u) => a + u._count, 0);
  const films = media.find((m) => m.kind === "YOUTUBE")?._count ?? 0;
  const photos = media.find((m) => m.kind === "IMAGE")?._count ?? 0;

  return (
    <>
      <PageHead title="Overview" sub="What needs your attention today." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="New leads" value={newLeads} hint={`${weekLeads} in the last 7 days`} href="/admin/leads?status=NEW" />
        <Stat label="Homes available" value={count("AVAILABLE")} hint={`${count("RESERVED")} reserved · ${count("SOLD")} sold of ${total}`} href="/admin/projects" />
        <Stat label="Residences" value={residences} href="/admin/residences" />
        <Stat label="Media" value={photos + films} hint={`${photos} photos · ${films} YouTube films`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <div className="mb-5 flex items-center justify-between"><h2 className="font-serif text-3xl">Sales by project</h2><Link href="/admin/projects" className="text-sm text-gold">Manage →</Link></div>
          <ul className="flex flex-col gap-5">
            {projects.map((p) => {
              const sold = p.units.filter((u) => u.status === "SOLD").length;
              const res = p.units.filter((u) => u.status === "RESERVED").length;
              const n = p.units.length || 1;
              return (
                <li key={p.id} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <Link href={`/admin/projects/${p.id}`} className="font-medium hover:text-gold">{p.name}</Link>
                    <span className="text-xs text-muted">{sold} sold · {res} reserved · {p.units.length - sold - res} available</span>
                  </div>
                  <div className="flex h-2.5 overflow-hidden rounded-full bg-bone/10" role="img" aria-label={`${Math.round((sold / n) * 100)}% sold`}>
                    <span className="bg-bone" style={{ width: `${(sold / n) * 100}%` }} />
                    <span className="bg-gold-dim" style={{ width: `${(res / n) * 100}%` }} />
                  </div>
                  <span className="text-xs text-faint">{statusLabel[p.status]} · {p.progress}% built · sold value {aed(p.units.filter((u) => u.status === "SOLD").reduce((a, u) => a + u.price, 0))}</span>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card>
          <div className="mb-5 flex items-center justify-between"><h2 className="font-serif text-3xl">Latest leads</h2><Link href="/admin/leads" className="text-sm text-gold">All →</Link></div>
          <ul className="flex flex-col divide-y divide-bone/10">
            {recent.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{l.name}</span>
                  <span className="truncate text-xs text-muted">{l.project?.name ?? l.residence?.title ?? "General"}{l.unitCode ? ` · ${l.unitCode}` : ""} · {l.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                </div>
                <Badge value={l.status} label={statusLabel[l.status]} />
              </li>
            ))}
            {recent.length === 0 && <li className="py-3 text-sm text-muted">No leads yet.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
