import Link from "next/link";
import { db } from "@/lib/db";
import { PageHead, Badge } from "@/components/admin/ui";
import { statusLabel } from "@/lib/format";
import { youtubeThumb } from "@/lib/youtube";

export const metadata = { title: "Projects" };

export default async function AdminProjects() {
  const projects = await db.project.findMany({ orderBy: { sort: "asc" }, include: { media: { orderBy: { sort: "asc" } }, units: { select: { status: true } }, _count: { select: { leads: true } } } });
  return (
    <>
      <PageHead title="Projects" sub="Developments with floors and homes buyers can pick." action={<Link href="/admin/projects/new" className="btn-gold">+ New project</Link>} />
      <div className="overflow-x-auto rounded-2xl border border-bone/10">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-panel text-left text-xs tracking-[0.1em] text-muted uppercase">
            <tr><th className="p-4">Project</th><th className="p-4">Status</th><th className="p-4">Homes</th><th className="p-4">Media</th><th className="p-4">Leads</th><th className="p-4">Visible</th></tr>
          </thead>
          <tbody className="divide-y divide-bone/10">
            {projects.map((p) => {
              const cover = p.media.find((m) => m.kind === "IMAGE");
              const film = p.media.find((m) => m.kind === "YOUTUBE");
              const src = cover?.url ?? (film?.youtubeId ? youtubeThumb(film.youtubeId) : null);
              return (
                <tr key={p.id} className="bg-ink-2 hover:bg-panel">
                  <td className="p-4">
                    <Link href={`/admin/projects/${p.id}`} className="flex items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <span className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-panel-2">{src && <img src={src} alt="" className="h-full w-full object-cover" />}</span>
                      <span className="flex flex-col"><span className="font-semibold hover:text-gold">{p.name}</span><span className="text-xs text-muted">{p.area}</span></span>
                    </Link>
                  </td>
                  <td className="p-4"><Badge value={p.status} label={statusLabel[p.status]} /></td>
                  <td className="p-4 text-muted">{p.units.filter((u) => u.status === "AVAILABLE").length} / {p.units.length} available</td>
                  <td className="p-4 text-muted">{p.media.filter((m) => m.kind === "IMAGE").length} photos · {p.media.filter((m) => m.kind === "YOUTUBE").length} films</td>
                  <td className="p-4 text-muted">{p._count.leads}</td>
                  <td className="p-4">{p.published ? <span className="text-emerald-300">Live</span> : <span className="text-faint">Hidden</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
