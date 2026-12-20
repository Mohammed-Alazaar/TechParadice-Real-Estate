import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHead, Card } from "@/components/admin/ui";
import { ProjectForm, ConfirmButton } from "@/components/admin/forms";
import { MediaManager } from "@/components/admin/MediaManager";
import { UnitsManager } from "@/components/admin/UnitsManager";
import { deleteProject } from "@/app/admin/actions";

export default async function EditProject({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const p = await db.project.findUnique({ where: { id }, include: { media: { orderBy: { sort: "asc" } }, units: { orderBy: [{ floor: "asc" }, { slot: "asc" }] } } });
  if (!p) notFound();
  const remove = deleteProject.bind(null, p.id);

  return (
    <>
      <Link href="/admin/projects" className="text-sm text-muted hover:text-gold">← Projects</Link>
      <PageHead title={p.name} sub={p.area}
        action={<div className="flex gap-3"><Link href={`/projects/${p.slug}`} target="_blank" className="btn-ghost">View on site ↗</Link><ConfirmButton action={remove} label="Delete" confirmText={`Delete ${p.name} with all its homes, photos and films? This can't be undone.`} /></div>} />
      {created && <p role="status" className="mb-6 rounded-xl bg-emerald-400/10 p-4 text-sm text-emerald-200">Project created with {p.units.length} homes. Now add photos and films below.</p>}
      <nav aria-label="Sections" className="mb-6 flex gap-2 text-sm">
        {[["#details", "Details"], ["#media", "Photos & films"], ["#units", "Homes & floors"]].map(([h, l]) => <a key={h} href={h} className="rounded-full border border-bone/15 px-4 py-2 hover:border-gold">{l}</a>)}
      </nav>
      <div className="flex flex-col gap-6">
        <Card><h2 id="details" className="mb-5 scroll-mt-6 font-serif text-3xl">Details</h2><ProjectForm project={p} /></Card>
        <Card><h2 id="media" className="mb-5 scroll-mt-6 font-serif text-3xl">Photos &amp; films</h2><MediaManager projectId={p.id} items={p.media} /></Card>
        <Card><h2 id="units" className="mb-5 scroll-mt-6 font-serif text-3xl">Homes &amp; floors</h2><UnitsManager projectId={p.id} floors={p.floors} units={p.units} /></Card>
      </div>
    </>
  );
}
