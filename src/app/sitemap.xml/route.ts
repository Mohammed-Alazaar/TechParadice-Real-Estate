import { getProjects, getResidences } from "@/lib/queries";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

type Entry = { loc: string; lastmod: Date; changefreq: string; priority: number; images?: string[] };

/** Escape the five XML special characters (image URLs contain "&"). */
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

function toXml(entries: Entry[]) {
  const urls = entries
    .map((e) => {
      const images = (e.images ?? [])
        .map((src) => `\n    <image:image>\n      <image:loc>${esc(src)}</image:loc>\n    </image:image>`)
        .join("");
      return `  <url>
    <loc>${esc(e.loc)}</loc>
    <lastmod>${new Date(e.lastmod).toISOString()}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority.toFixed(1)}</priority>${images}
  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
}

export async function GET() {
  const now = new Date();
  const entries: Entry[] = [
    { loc: `${SITE_URL}/`, lastmod: now, changefreq: "weekly", priority: 1 },
    { loc: `${SITE_URL}/projects`, lastmod: now, changefreq: "weekly", priority: 0.9 },
    { loc: `${SITE_URL}/residences`, lastmod: now, changefreq: "weekly", priority: 0.9 },
    { loc: `${SITE_URL}/films`, lastmod: now, changefreq: "monthly", priority: 0.6 },
    { loc: `${SITE_URL}/about`, lastmod: now, changefreq: "yearly", priority: 0.5 },
    { loc: `${SITE_URL}/contact`, lastmod: now, changefreq: "yearly", priority: 0.7 },
  ];
  try {
    const [projects, residences] = await Promise.all([getProjects(), getResidences()]);
    for (const p of projects) {
      entries.push({ loc: `${SITE_URL}/projects/${p.slug}`, lastmod: p.updatedAt, changefreq: "weekly", priority: 0.8, images: p.cover ? [p.cover] : [] });
    }
    for (const r of residences) {
      entries.push({ loc: `${SITE_URL}/residences/${r.slug}`, lastmod: r.updatedAt, changefreq: "weekly", priority: 0.8, images: r.cover ? [r.cover] : [] });
    }
  } catch {
    // Database unavailable: still serve the static pages.
  }
  return new Response(toXml(entries), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
