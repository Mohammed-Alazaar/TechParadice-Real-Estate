import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHead, Card } from "@/components/admin/ui";
import { ResidenceForm, ConfirmButton } from "@/components/admin/forms";
import { MediaManager } from "@/components/admin/MediaManager";
import { deleteResidence } from "@/app/admin/actions";

export default async function EditResidence({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const r = await db.residence.findUnique({ where: { id }, include: { media: { orderBy: { sort: "asc" } } } });
  if (!r) notFound();
  const remove = deleteResidence.bind(null, r.id);
  return (
    <>
      <Link href="/admin/residences" className="text-sm text-muted hover:text-gold">← Residences</Link>
      <PageHead title={r.title} sub={r.area}
        action={<div className="flex gap-3"><Link href={`/residences/${r.slug}`} target="_blank" className="btn-ghost">View on site ↗</Link><ConfirmButton action={remove} label="Delete" confirmText={`Delete ${r.title} with all its photos and films? This can't be undone.`} /></div>} />
      {created && <p role="status" className="mb-6 rounded-xl bg-emerald-400/10 p-4 text-sm text-emerald-200">Residence created. Now add photos and films below.</p>}
      <div className="flex flex-col gap-6">
        <Card><h2 className="mb-5 font-serif text-3xl">Details</h2><ResidenceForm residence={r} /></Card>
        <Card><h2 className="mb-5 font-serif text-3xl">Photos &amp; films</h2><MediaManager residenceId={r.id} items={r.media} /></Card>
      </div>
    </>
  );
}
