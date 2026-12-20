import { getSettings } from "@/lib/db";
import { PageHead, Card } from "@/components/admin/ui";
import { SettingsForm, PasswordForm } from "@/components/admin/forms";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const s = await getSettings();
  return (
    <>
      <PageHead title="Settings" sub="Company details shown in the footer and contact page." />
      <div className="flex flex-col gap-6">
        <Card><h2 className="mb-5 font-serif text-3xl">Company</h2><SettingsForm s={s} /></Card>
        <Card><h2 className="mb-5 font-serif text-3xl">Your password</h2><PasswordForm /></Card>
      </div>
    </>
  );
}
