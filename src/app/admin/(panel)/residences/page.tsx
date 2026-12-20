import Link from "next/link";
import { db } from "@/lib/db";
import { PageHead, Badge } from "@/components/admin/ui";
import { aed, statusLabel } from "@/lib/format";

export const metadata = { title: "Residences" };

export default async function AdminResidences() {
  const list = await db.residence.findMany({ orderBy: [{ sort: "asc" }, { createdAt: "desc" }], include: { media: { orderBy: { sort: "asc" } }, _count: { select: { leads: true } } } });
  return (
    <>
      <PageHead title="Residences" sub="Individual villas, houses and penthouses." action={<Link href="/admin/residences/new" className="btn-gold">+ New residence</Link>} />
      <div className="overflow-x-auto rounded-2xl border border-bone/10">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-panel text-left text-xs tracking-[0.1em] text-muted uppercase">
            <tr><th className="p-4">Residence</th><th className="p-4">Status</th><th className="p-4">Price</th><th className="p-4">Media</th><th className="p-4">Leads</th><th className="p-4">Visible</th></tr>
          </thead>
          <tbody className="divide-y divide-bone/10">
            {list.map((r) => {
              const cover = r.media.find((m) => m.kind === "IMAGE")?.url;
              return (
                <tr key={r.id} className="bg-ink-2 hover:bg-panel">
                  <td className="p-4">
                    <Link href={`/admin/residences/${r.id}`} className="flex items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <span className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-panel-2">{cover && <img src={cover} alt="" className="h-full w-full object-cover" />}</span>
                      <span className="flex flex-col"><span className="font-semibold hover:text-gold">{r.title}</span><span className="text-xs text-muted">{r.area} · {r.bedrooms} bed · {r.size} m²</span></span>
                    </Link>
                  </td>
                  <td className="p-4"><Badge value={r.status} label={statusLabel[r.status]} /></td>
                  <td className="p-4">{aed(r.price)}</td>
                  <td className="p-4 text-muted">{r.media.filter((m) => m.kind === "IMAGE").length} photos · {r.media.filter((m) => m.kind === "YOUTUBE").length} films</td>
                  <td className="p-4 text-muted">{r._count.leads}</td>
                  <td className="p-4">{r.published ? <span className="text-emerald-300">Live</span> : <span className="text-faint">Hidden</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
