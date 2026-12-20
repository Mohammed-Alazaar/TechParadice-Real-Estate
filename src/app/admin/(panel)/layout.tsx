import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";
import { logout } from "../actions";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const newLeads = await db.lead.count({ where: { status: "NEW" } });
  return (
    <div className="min-h-screen bg-ink-2 lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="flex flex-col gap-6 border-b border-bone/10 bg-ink p-5 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between">
          <Link href="/admin" className="font-serif text-3xl">Solenne<span className="text-gold">.</span></Link>
          <span className="chip bg-panel-2 text-muted">Admin</span>
        </div>
        <AdminNav newLeads={newLeads} />
        <div className="mt-auto hidden flex-col gap-3 border-t border-bone/10 pt-5 text-sm lg:flex">
          <Link href="/" target="_blank" className="text-muted hover:text-gold">View website ↗</Link>
          <span className="truncate text-faint">{session.email}</span>
          <form action={logout}><button className="text-muted hover:text-bone">Sign out</button></form>
        </div>
      </aside>
      <main className="min-w-0 p-5 md:p-10">{children}</main>
    </div>
  );
}
