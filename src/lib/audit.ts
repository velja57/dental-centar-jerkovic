import "server-only";
import { headers } from "next/headers";
import { db } from "@/db";
import { auditLog } from "@/db/schema";
import type { Session } from "@/lib/auth";

export type AuditAction = "view" | "create" | "update" | "delete" | "export" | "anonymize" | "backup";
export type AuditEntity = "patient" | "appointment" | "treatment" | "payment" | "plan" | "backup" | "doctor";

/**
 * Evidencija ko je otvarao ili menjao kartone. Admin čuva zdravstvene podatke, pa ordinacija mora
 * da zna ko je i kada pristupao (i da to pokaže pacijentu ili inspekciji ako zatraži).
 * Greška u evidenciji nikad ne prekida rad u adminu.
 */
export async function audit(
  s: Pick<Session, "id"> | null,
  action: AuditAction,
  entity: AuditEntity,
  opts: { entityId?: number | null; patientId?: number | null; detail?: string | null } = {},
) {
  try {
    const h = await headers();
    const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "").trim().slice(0, 64) || null;
    await db.insert(auditLog).values({
      doctorId: s?.id ?? null,
      action,
      entity,
      entityId: opts.entityId ?? null,
      patientId: opts.patientId ?? null,
      detail: opts.detail?.slice(0, 300) ?? null,
      ip,
    });
  } catch (e) {
    console.error("audit", e);
  }
}
