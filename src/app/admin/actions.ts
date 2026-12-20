"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { isDemo } from "@/lib/demo";
import { requireAdmin } from "@/lib/auth";
import { SESSION_COOKIE, cookieOptions, signSession } from "@/lib/session";
import { saveImage } from "@/lib/storage";
import { parseYouTubeId } from "@/lib/youtube";
import { generateUnits as buildUnits } from "@/lib/units";
import { slugify } from "@/lib/format";

export type FormState = { ok: boolean; message: string } | null;
type Owner = { projectId?: string; residenceId?: string };

const lines = (v: FormDataEntryValue | null) => String(v ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
const refreshSite = () => revalidatePath("/", "layout");

/* ---------- auth ---------- */

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (isDemo) return { ok: false, message: "The admin dashboard needs a database. Add DATABASE_URL to .env, then run the migrate and seed commands from the README." };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const user = await db.adminUser.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return { ok: false, message: "Wrong email or password." };
  (await cookies()).set(SESSION_COOKIE, await signSession({ sub: user.id, email: user.email, name: user.name }), cookieOptions);
  const next = String(form.get("next") ?? "");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const session = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (next.length < 10) return { ok: false, message: "New password must be at least 10 characters." };
  const user = await db.adminUser.findUnique({ where: { id: session.sub } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) return { ok: false, message: "Current password is wrong." };
  await db.adminUser.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  return { ok: true, message: "Password updated." };
}

/* ---------- projects ---------- */

const ProjectSchema = z.object({
  name: z.string().trim().min(2, "Name is required."),
  slug: z.string().trim().optional(),
  area: z.string().trim().min(2, "Area is required."),
  tagline: z.string().trim().min(2, "Tagline is required."),
  description: z.string().trim().min(10, "Description is too short."),
  status: z.enum(["UNDER_CONSTRUCTION", "READY"]),
  progress: z.coerce.number().int().min(0).max(100),
  handover: z.string().trim().min(1, "Handover is required."),
  floors: z.coerce.number().int().min(1).max(120),
  sort: z.coerce.number().int().default(0),
});

function parseNearby(raw: FormDataEntryValue | null) {
  return lines(raw).map((l) => { const [place, time = ""] = l.split("|").map((s) => s.trim()); return { place, time }; }).filter((x) => x.place);
}
function parsePlan(raw: FormDataEntryValue | null) {
  return lines(raw).map((l) => { const [pct, label = ""] = l.split("|").map((s) => s.trim()); return { pct: Number(pct.replace("%", "")), label }; }).filter((x) => x.pct > 0);
}

export async function saveProject(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = ProjectSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
  const id = String(form.get("id") ?? "");
  const { slug, ...data } = parsed.data;
  const payload = {
    ...data,
    slug: slugify(slug || data.name),
    hasPenthouse: form.get("hasPenthouse") === "on",
    featured: form.get("featured") === "on",
    published: form.get("published") === "on",
    amenities: lines(form.get("amenities")),
    nearby: parseNearby(form.get("nearby")),
    paymentPlan: parsePlan(form.get("paymentPlan")),
  };
  const clash = await db.project.findFirst({ where: { slug: payload.slug, NOT: id ? { id } : undefined } });
  if (clash) return { ok: false, message: `The address /projects/${payload.slug} is already used.` };
  if (id) {
    await db.project.update({ where: { id }, data: payload });
    refreshSite();
    return { ok: true, message: "Project saved." };
  }
  if (!payload.sort) payload.sort = ((await db.project.aggregate({ _max: { sort: true } }))._max.sort ?? 0) + 1;
  const created = await db.project.create({ data: payload });
  await db.unit.createMany({ data: buildUnits(created.floors, created.hasPenthouse).map((u) => ({ ...u, projectId: created.id })) });
  refreshSite();
  redirect(`/admin/projects/${created.id}?created=1`);
}

export async function deleteProject(id: string) {
  await requireAdmin();
  await db.project.delete({ where: { id } });
  refreshSite();
  redirect("/admin/projects");
}

/* ---------- units ---------- */

export async function regenerateUnits(projectId: string, basePerSqm: number) {
  await requireAdmin();
  const p = await db.project.findUniqueOrThrow({ where: { id: projectId } });
  await db.$transaction([
    db.unit.deleteMany({ where: { projectId } }),
    db.unit.createMany({ data: buildUnits(p.floors, p.hasPenthouse, basePerSqm).map((u) => ({ ...u, projectId })) }),
  ]);
  refreshSite();
}

/**
 * Adds homes only where they are missing (e.g. after raising the floor count), keeping every existing home and its edits.
 * If the project has a penthouse that is no longer on the top floor, it is moved up (status and price kept) before filling the gaps.
 */
export async function addMissingUnits(projectId: string, basePerSqm: number): Promise<{ created: number; movedPenthouse: boolean }> {
  await requireAdmin();
  const p = await db.project.findUniqueOrThrow({ where: { id: projectId }, include: { units: true } });
  const existing = p.units;
  let movedPenthouse = false;

  const result = await db.$transaction(async (tx) => {
    if (p.hasPenthouse) {
      const ph = existing.find((u) => u.slot === "PH");
      const topTaken = existing.some((u) => u.floor === p.floors && u.slot !== "PH");
      if (ph && ph.floor < p.floors && !topTaken) {
        await tx.unit.update({ where: { id: ph.id }, data: { floor: p.floors } });
        ph.floor = p.floors;
        movedPenthouse = true;
      }
    }
    const taken = new Set(existing.map((u) => `${u.floor}:${u.slot}`));
    const codes = new Set(existing.map((u) => u.code));
    const toCreate = buildUnits(p.floors, p.hasPenthouse, basePerSqm)
      .filter((u) => !taken.has(`${u.floor}:${u.slot}`) && !codes.has(u.code))
      .map((u) => ({ ...u, projectId }));
    if (toCreate.length) await tx.unit.createMany({ data: toCreate, skipDuplicates: true });
    return toCreate.length;
  });

  refreshSite();
  return { created: result, movedPenthouse };
}

const UnitSchema = z.object({
  bedrooms: z.coerce.number().int().min(0).max(12),
  size: z.coerce.number().int().min(10).max(5000),
  view: z.string().trim().min(1).max(60),
  price: z.coerce.number().int().min(0),
  status: z.enum(["AVAILABLE", "RESERVED", "SOLD"]),
});

export async function updateUnit(id: string, values: z.input<typeof UnitSchema>) {
  await requireAdmin();
  const data = UnitSchema.parse(values);
  await db.unit.update({ where: { id }, data });
  refreshSite();
}

export async function setFloorStatus(projectId: string, floor: number, status: "AVAILABLE" | "RESERVED" | "SOLD") {
  await requireAdmin();
  await db.unit.updateMany({ where: { projectId, floor }, data: { status } });
  refreshSite();
}

export async function setUnitsStatus(projectId: string, ids: string[], status: "AVAILABLE" | "RESERVED" | "SOLD") {
  await requireAdmin();
  const parsed = z.object({ ids: z.array(z.string().min(1)).min(1).max(2000), status: z.enum(["AVAILABLE", "RESERVED", "SOLD"]) }).parse({ ids, status });
  await db.unit.updateMany({ where: { projectId, id: { in: parsed.ids } }, data: { status: parsed.status } });
  refreshSite();
}

/* ---------- residences ---------- */

const ResidenceSchema = z.object({
  title: z.string().trim().min(2, "Title is required."),
  slug: z.string().trim().optional(),
  area: z.string().trim().min(2, "Area is required."),
  description: z.string().trim().min(10, "Description is too short."),
  bedrooms: z.coerce.number().int().min(0),
  bathrooms: z.coerce.number().int().min(0),
  size: z.coerce.number().int().min(10),
  plot: z.union([z.literal(""), z.coerce.number().int().min(0)]).optional(),
  price: z.coerce.number().int().min(0),
  status: z.enum(["AVAILABLE", "RESERVED", "SOLD"]),
  sort: z.coerce.number().int().default(0),
});

export async function saveResidence(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = ResidenceSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
  const id = String(form.get("id") ?? "");
  const { slug, plot, ...data } = parsed.data;
  const payload = {
    ...data,
    plot: plot === "" || plot === undefined ? null : plot,
    slug: slugify(slug || data.title),
    features: lines(form.get("features")),
    featured: form.get("featured") === "on",
    published: form.get("published") === "on",
  };
  const clash = await db.residence.findFirst({ where: { slug: payload.slug, NOT: id ? { id } : undefined } });
  if (clash) return { ok: false, message: `The address /residences/${payload.slug} is already used.` };
  if (id) {
    await db.residence.update({ where: { id }, data: payload });
    refreshSite();
    return { ok: true, message: "Residence saved." };
  }
  if (!payload.sort) payload.sort = ((await db.residence.aggregate({ _max: { sort: true } }))._max.sort ?? 0) + 1;
  const created = await db.residence.create({ data: payload });
  refreshSite();
  redirect(`/admin/residences/${created.id}?created=1`);
}

export async function deleteResidence(id: string) {
  await requireAdmin();
  await db.residence.delete({ where: { id } });
  refreshSite();
  redirect("/admin/residences");
}

/* ---------- media ---------- */

async function nextSort(owner: Owner) {
  const last = await db.media.findFirst({ where: owner, orderBy: { sort: "desc" }, select: { sort: true } });
  return (last?.sort ?? -1) + 1;
}

function ownerFrom(form: FormData): Owner {
  const projectId = String(form.get("projectId") ?? "") || undefined;
  const residenceId = String(form.get("residenceId") ?? "") || undefined;
  if (!projectId === !residenceId) throw new Error("Media must belong to one project or one residence.");
  return { projectId, residenceId };
}

export async function addYouTube(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const owner = ownerFrom(form);
  const link = String(form.get("url") ?? "");
  const youtubeId = parseYouTubeId(link);
  if (!youtubeId) return { ok: false, message: "That doesn't look like a YouTube link. Paste the full video address." };
  await db.media.create({ data: { ...owner, kind: "YOUTUBE", url: `https://www.youtube.com/watch?v=${youtubeId}`, youtubeId, caption: String(form.get("caption") ?? "").trim() || "Film", sort: await nextSort(owner) } });
  refreshSite();
  return { ok: true, message: "Film added to the gallery." };
}

export async function addImages(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const owner = ownerFrom(form);
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const link = String(form.get("imageUrl") ?? "").trim();
  if (!files.length && !link) return { ok: false, message: "Choose at least one photo, or paste an image link." };
  let sort = await nextSort(owner);
  try {
    for (const file of files) {
      const url = await saveImage(file);
      await db.media.create({ data: { ...owner, kind: "IMAGE", url, caption: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "), sort: sort++ } });
    }
    if (link) {
      if (!/^https:\/\//.test(link)) return { ok: false, message: "Image links must start with https://" };
      await db.media.create({ data: { ...owner, kind: "IMAGE", url: link, caption: null, sort: sort++ } });
    }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Upload failed." };
  }
  refreshSite();
  const n = files.length + (link ? 1 : 0);
  return { ok: true, message: `${n} photo${n > 1 ? "s" : ""} added.` };
}

export async function reorderMedia(ids: string[]) {
  await requireAdmin();
  await db.$transaction(ids.map((id, i) => db.media.update({ where: { id }, data: { sort: i } })));
  refreshSite();
}

export async function updateCaption(id: string, caption: string) {
  await requireAdmin();
  await db.media.update({ where: { id }, data: { caption: caption.trim().slice(0, 120) || null } });
  refreshSite();
}

export async function deleteMedia(id: string) {
  await requireAdmin();
  await db.media.delete({ where: { id } });
  refreshSite();
}

/* ---------- leads ---------- */

export async function updateLead(id: string, data: { status?: "NEW" | "CONTACTED" | "VIEWING_BOOKED" | "WON" | "LOST"; notes?: string }) {
  await requireAdmin();
  await db.lead.update({ where: { id }, data });
  revalidatePath("/admin", "layout");
}

export async function deleteLead(id: string) {
  await requireAdmin();
  await db.lead.delete({ where: { id } });
  revalidatePath("/admin", "layout");
}

/* ---------- settings ---------- */

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const film = get("heroFilm");
  const heroFilmId = film ? parseYouTubeId(film) : "";
  if (film && !heroFilmId) return { ok: false, message: "The homepage film link isn't a valid YouTube link." };
  await db.settings.upsert({
    where: { id: 1 },
    update: { companyName: get("companyName"), phone: get("phone"), email: get("email"), address: get("address"), instagram: get("instagram"), youtube: get("youtube"), linkedin: get("linkedin"), heroFilmId: heroFilmId ?? "" },
    create: { id: 1 },
  });
  refreshSite();
  return { ok: true, message: "Settings saved." };
}
