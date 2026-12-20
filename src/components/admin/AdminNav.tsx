"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/residences", label: "Residences" },
  { href: "/admin/leads", label: "Leads" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminNav({ newLeads }: { newLeads: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map((i) => {
        const on = i.exact ? path === i.href : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined}
            className={`flex min-h-11 shrink-0 items-center justify-between gap-3 rounded-xl px-4 text-sm font-medium transition-colors ${on ? "bg-bone text-ink" : "text-bone-2 hover:bg-panel-2 hover:text-bone"}`}>
            {i.label}
            {i.label === "Leads" && newLeads > 0 && <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold text-ink">{newLeads}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
