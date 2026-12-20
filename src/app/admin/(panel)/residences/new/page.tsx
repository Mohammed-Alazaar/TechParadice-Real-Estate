import Link from "next/link";
import { PageHead, Card } from "@/components/admin/ui";
import { ResidenceForm } from "@/components/admin/forms";

export const metadata = { title: "New residence" };

export default function NewResidence() {
  return (
    <>
      <Link href="/admin/residences" className="text-sm text-muted hover:text-gold">← Residences</Link>
      <PageHead title="New residence" sub="After you create it you can add photos and YouTube films." />
      <Card><ResidenceForm /></Card>
    </>
  );
}
