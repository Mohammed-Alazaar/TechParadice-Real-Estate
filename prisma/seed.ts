import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateUnits } from "../src/lib/units";
import { SAMPLE_PROJECTS, SAMPLE_RESIDENCES, SAMPLE_SETTINGS, sampleUnitStatus } from "../src/lib/sample-data";

const prisma = new PrismaClient();

async function main() {
  await prisma.lead.deleteMany();
  await prisma.media.deleteMany();
  await prisma.unit.deleteMany();
  await prisma.project.deleteMany();
  await prisma.residence.deleteMany();

  const email = process.env.ADMIN_EMAIL ?? "admin@solenne.example";
  const password = process.env.ADMIN_PASSWORD ?? "solenne-admin";
  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash: await bcrypt.hash(password, 10) },
    create: { email, name: "Site admin", passwordHash: await bcrypt.hash(password, 10) },
  });

  await prisma.settings.upsert({ where: { id: 1 }, update: {}, create: SAMPLE_SETTINGS });

  const projects = SAMPLE_PROJECTS;

  for (const p of projects) {
    const { media, base, soldBias, ...data } = p;
    const project = await prisma.project.create({ data });
    const units = generateUnits(p.floors, p.hasPenthouse, base).map((u, i) => ({ ...u, projectId: project.id, status: u.slot === "PH" ? ("AVAILABLE" as const) : sampleUnitStatus(u.floor, i % 6, soldBias) }));
    await prisma.unit.createMany({ data: units });
    await prisma.media.createMany({ data: media.map((m, i) => ({ ...m, sort: i, projectId: project.id })) });
  }

  const residences = SAMPLE_RESIDENCES;
  for (const r of residences) {
    const { media, ...data } = r;
    const res = await prisma.residence.create({ data });
    await prisma.media.createMany({ data: media.map((m, i) => ({ ...m, sort: i, residenceId: res.id })) });
  }

  const creek = await prisma.project.findUniqueOrThrow({ where: { slug: "creek-heights" } });
  const palm = await prisma.project.findUniqueOrThrow({ where: { slug: "palm-crescent-residences" } });
  const villa = await prisma.residence.findUniqueOrThrow({ where: { slug: "the-lagoon-villa" } });
  const day = 86_400_000;
  const leads = [
    { name: "Omar Haddad", phone: "+971 50 111 2233", email: "omar@example.com", projectId: creek.id, unitCode: "9A", status: "NEW" as const, message: "Interested in a corner unit, high floor.", ago: 0.2 },
    { name: "Sara Lindqvist", phone: "+46 70 555 0101", email: "sara@example.com", projectId: palm.id, status: "CONTACTED" as const, message: "Looking for a 3-bed with sea view.", ago: 1 },
    { name: "Rahul Mehta", phone: "+971 55 222 3344", residenceId: villa.id, status: "VIEWING_BOOKED" as const, preferredDate: "2027-01-08", ago: 2 },
    { name: "Layla Nasser", phone: "+971 52 777 8899", projectId: creek.id, unitCode: "PH", status: "NEW" as const, message: "Please send the penthouse floor plan.", ago: 0.5 },
    { name: "James Carter", phone: "+44 7700 900123", email: "james@example.com", projectId: palm.id, status: "WON" as const, ago: 9 },
    { name: "Mina Park", phone: "+82 10 5555 1212", projectId: creek.id, unitCode: "12C", status: "LOST" as const, ago: 14 },
  ];
  for (const { ago, ...l } of leads) await prisma.lead.create({ data: { ...l, createdAt: new Date(Date.now() - ago * day) } });

  console.log(`Seeded. Admin login: ${email} / ${password}`);
}

main().finally(() => prisma.$disconnect());
