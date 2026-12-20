"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { isDemo } from "@/lib/demo";

export type LeadState = { ok: boolean; message: string } | null;

const LeadSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  phone: z.string().trim().min(6, "Please enter a phone number.").max(40),
  email: z.union([z.literal(""), z.email("That email doesn't look right.")]).optional(),
  message: z.string().trim().max(2000).optional(),
  preferredDate: z.string().trim().max(20).optional(),
  projectId: z.string().optional(),
  residenceId: z.string().optional(),
  unitCode: z.string().trim().max(10).optional(),
  website: z.string().max(0).optional(), // honeypot: real people leave it empty
});

export async function submitLead(_: LeadState, form: FormData): Promise<LeadState> {
  const parsed = LeadSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Please check the form." };
  const { website, email, projectId, residenceId, ...rest } = parsed.data;
  if (website) return { ok: true, message: "Thank you." };
  if (isDemo) return { ok: true, message: "Thank you — this is the demo version, so the request wasn't saved. Connect a database to collect leads." };
  await db.lead.create({
    data: { ...rest, email: email || null, projectId: projectId || null, residenceId: residenceId || null },
  });
  return { ok: true, message: "Thank you — an advisor will call you within one working day." };
}
