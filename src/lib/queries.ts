import "server-only";
import { db } from "./db";
import { demoProjects, demoResidences, isDemo } from "./demo";

const mediaOrder = { orderBy: { sort: "asc" as const } };

export async function getProjects(status?: "UNDER_CONSTRUCTION" | "READY") {
  if (isDemo) return demoProjects.filter((p) => !status || p.status === status).map(withStats);
  const projects = await db.project.findMany({
    where: { published: true, ...(status ? { status } : {}) },
    orderBy: { sort: "asc" },
    include: { media: mediaOrder, units: { select: { price: true, status: true, bedrooms: true, slot: true } } },
  });
  return projects.map(withStats);
}

export async function getProject(slug: string) {
  if (isDemo) {
    const d = demoProjects.find((x) => x.slug === slug);
    return d ? withStats(d) : null;
  }
  const p = await db.project.findFirst({
    where: { slug, published: true },
    include: { media: mediaOrder, units: { orderBy: [{ floor: "asc" }, { slot: "asc" }] } },
  });
  return p ? withStats(p) : null;
}

type WithUnits = { units: { price: number; status: string; bedrooms: number; slot: string }[]; media: { kind: string; url: string; youtubeId: string | null }[] };

function withStats<T extends WithUnits>(p: T) {
  const available = p.units.filter((u) => u.status === "AVAILABLE");
  const beds = p.units.filter((u) => u.slot !== "PH").map((u) => u.bedrooms);
  const cover = p.media.find((m) => m.kind === "IMAGE")?.url ?? null;
  const films = p.media.filter((m) => m.kind === "YOUTUBE");
  return {
    ...p,
    cover,
    filmId: films[0]?.youtubeId ?? null,
    photoCount: p.media.length - films.length,
    filmCount: films.length,
    availableCount: available.length,
    totalUnits: p.units.length,
    priceFrom: available.length ? Math.min(...available.map((u) => u.price)) : p.units.length ? Math.min(...p.units.map((u) => u.price)) : 0,
    bedRange: beds.length ? `${Math.min(...beds)}–${Math.max(...beds)} bed${p.units.some((u) => u.slot === "PH") ? " · penthouse" : ""}` : "",
  };
}

export async function getResidences() {
  const list = isDemo ? demoResidences : await db.residence.findMany({ where: { published: true }, orderBy: [{ sort: "asc" }, { createdAt: "desc" }], include: { media: mediaOrder } });
  return list.map((r) => ({ ...r, cover: r.media.find((m) => m.kind === "IMAGE")?.url ?? null, filmCount: r.media.filter((m) => m.kind === "YOUTUBE").length }));
}


export async function getResidence(slug: string) {
  if (isDemo) return demoResidences.find((r) => r.slug === slug) ?? null;
  return db.residence.findFirst({ where: { slug, published: true }, include: { media: mediaOrder } });
}

export async function getFilms() {
  if (isDemo) {
    return [
      ...demoProjects.flatMap((p) => p.media.filter((m) => m.kind === "YOUTUBE").map((m) => ({ ...m, project: { name: p.name, slug: p.slug }, residence: null }))),
      ...demoResidences.flatMap((r) => r.media.filter((m) => m.kind === "YOUTUBE").map((m) => ({ ...m, project: null, residence: { title: r.title, slug: r.slug } }))),
    ];
  }
  return db.media.findMany({
    where: { kind: "YOUTUBE", OR: [{ project: { published: true } }, { residence: { published: true } }] },
    orderBy: [{ createdAt: "asc" }],
    include: { project: { select: { name: true, slug: true } }, residence: { select: { title: true, slug: true } } },
  });
}
