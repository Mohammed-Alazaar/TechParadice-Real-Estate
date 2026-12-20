import { PrismaClient } from "@prisma/client";
import { demoSettings, isDemo } from "./demo";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient(): PrismaClient {
  if (isDemo) {
    // Demo mode: never open a connection. Anything that still touches the database gets a clear message.
    return new Proxy({} as PrismaClient, {
      get() {
        throw new Error("No database configured (demo mode). Set DATABASE_URL in .env to use the admin dashboard.");
      },
    });
  }
  return new PrismaClient();
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production" && !isDemo) globalForPrisma.prisma = db;

export async function getSettings() {
  if (isDemo) return demoSettings;
  return (await db.settings.findUnique({ where: { id: 1 } })) ?? (await db.settings.create({ data: { id: 1 } }));
}
