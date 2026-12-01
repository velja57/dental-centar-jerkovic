"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { contentApprovals } from "@/db/schema";
import { categorySlug } from "@/content/services";
import { treatmentByKey } from "@/content/treatments";
import { treatmentHash } from "@/lib/approvals";
import { requireSession } from "@/lib/auth";
import { href } from "@/lib/i18n";

function refreshPublic(key: string) {
  const t = treatmentByKey(key);
  if (!t) return;
  for (const loc of ["sr", "en"] as const) {
    revalidatePath(href(loc, "services", categorySlug(t.category, loc), t.slug[loc]));
    revalidatePath(href(loc, "services", categorySlug(t.category, loc)));
  }
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/tretmani");
}

/** Stomatolog odobrava objavu stranice tretmana (tačno ovu verziju teksta). */
export async function approveTreatmentAction(fd: FormData) {
  const s = await requireSession();
  const key = String(fd.get("key") ?? "");
  const t = treatmentByKey(key);
  if (!t) return;
  const hash = treatmentHash(t);
  const id = `treatment:${key}`;
  const [row] = await db.select().from(contentApprovals).where(eq(contentApprovals.key, id));
  const at = new Date().toISOString();
  if (row) await db.update(contentApprovals).set({ doctorId: s.id, contentHash: hash, approvedAt: at }).where(eq(contentApprovals.key, id));
  else await db.insert(contentApprovals).values({ key: id, doctorId: s.id, contentHash: hash, approvedAt: at });
  refreshPublic(key);
}

/** Povlačenje odobrenja: stranica odmah prestaje da bude javna. */
export async function revokeTreatmentAction(fd: FormData) {
  await requireSession();
  const key = String(fd.get("key") ?? "");
  await db.delete(contentApprovals).where(eq(contentApprovals.key, `treatment:${key}`));
  refreshPublic(key);
}
