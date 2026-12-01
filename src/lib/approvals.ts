import "server-only";
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contentApprovals, doctors } from "@/db/schema";
import { treatments, type Treatment } from "@/content/treatments";

/** Otisak sadržaja: odobrenje važi samo za tačno ovaj tekst (izmena teksta → ponovo na odobrenje). */
export function treatmentHash(t: Treatment) {
  return createHash("sha256").update(JSON.stringify(t)).digest("hex").slice(0, 16);
}

export type ApprovalState = { status: "draft" } | { status: "approved"; doctorName: string; at: string } | { status: "changed"; doctorName: string; at: string };

/** Stanje odobrenja za sve tretmane (nacrt / odobren / izmenjen posle odobrenja). */
export async function treatmentApprovals(): Promise<Map<string, ApprovalState>> {
  const rows = await db
    .select({ key: contentApprovals.key, hash: contentApprovals.contentHash, at: contentApprovals.approvedAt, doctorName: doctors.name })
    .from(contentApprovals)
    .leftJoin(doctors, eq(contentApprovals.doctorId, doctors.id));
  const map = new Map<string, ApprovalState>();
  for (const t of treatments) {
    const r = rows.find((x) => x.key === `treatment:${t.key}`);
    if (!r) map.set(t.key, { status: "draft" });
    else if (r.hash === treatmentHash(t)) map.set(t.key, { status: "approved", doctorName: r.doctorName ?? "", at: r.at });
    else map.set(t.key, { status: "changed", doctorName: r.doctorName ?? "", at: r.at });
  }
  return map;
}

/** Tretmani koji smeju da budu javni (odobrena tačno ova verzija teksta). */
export async function approvedTreatments() {
  const map = await treatmentApprovals();
  return treatments.filter((t) => map.get(t.key)?.status === "approved");
}
