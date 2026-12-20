import Link from "next/link";
import { PageHead, Card } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/forms";

export const metadata = { title: "New project" };

export default function NewProject() {
  return (
    <>
      <Link href="/admin/projects" className="text-sm text-muted hover:text-gold">← Projects</Link>
      <PageHead title="New project" sub="After you create it you can add photos, YouTube films and edit each home." />
      <Card><ProjectForm /></Card>
    </>
  );
}
