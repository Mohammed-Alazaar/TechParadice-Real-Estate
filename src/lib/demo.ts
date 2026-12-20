import { generateUnits } from "./units";
import { SAMPLE_PROJECTS, SAMPLE_RESIDENCES, SAMPLE_SETTINGS, sampleUnitStatus } from "./sample-data";

/** Demo mode: no DATABASE_URL → the public site runs on the built-in sample data. */
export const isDemo = !process.env.DATABASE_URL;

const created = new Date("2026-01-01T00:00:00Z");

function media(list: (typeof SAMPLE_PROJECTS)[number]["media"], owner: string) {
  return list.map((m, i) => ({
    id: `${owner}-m${i}`, kind: m.kind, url: m.url, youtubeId: m.youtubeId ?? null, caption: m.caption, sort: i,
    projectId: null as string | null, residenceId: null as string | null, createdAt: created,
  }));
}

export const demoProjects = SAMPLE_PROJECTS.map((p) => {
  const id = `demo-${p.slug}`;
  const { base, soldBias, media: m, ...rest } = p;
  return {
    ...rest, id, featured: true, published: true, createdAt: created, updatedAt: created,
    media: media(m, id).map((x) => ({ ...x, projectId: id })),
    units: generateUnits(p.floors, p.hasPenthouse, base).map((u, i) => ({
      ...u, id: `${id}-${u.code}`, projectId: id,
      status: u.slot === "PH" ? ("AVAILABLE" as const) : sampleUnitStatus(u.floor, i % 6, soldBias),
    })),
  };
});

export const demoResidences = SAMPLE_RESIDENCES.map((r) => {
  const id = `demo-${r.slug}`;
  const { media: m, ...rest } = r;
  return { ...rest, id, published: true, createdAt: created, updatedAt: created, media: media(m, id).map((x) => ({ ...x, residenceId: id })) };
});

export const demoSettings = SAMPLE_SETTINGS;
