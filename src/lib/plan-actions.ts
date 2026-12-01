"use server";

import { randomBytes } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { planItems, services, treatmentPlans, treatments } from "@/db/schema";
import { audit } from "@/lib/audit";
import { requireSession } from "@/lib/auth";
import { addDays, isValidDate, nowInClinic } from "@/lib/time";

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};
const num = (fd: FormData, k: string) => {
  const raw = str(fd, k).replace(/\./g, "").replace(",", ".");
  if (raw === "") return NaN;
  const n = Number(raw);
  return Number.isFinite(n) ? n : NaN;
};
const nowIso = () => new Date().toISOString();

function refresh(planId?: number, patientId?: number) {
  if (planId) revalidatePath(`/admin/planovi/${planId}`);
  if (patientId) revalidatePath(`/admin/pacijenti/${patientId}`);
  revalidatePath("/admin/pozivi");
}

export async function createPlanAction(fd: FormData) {
  const s = await requireSession();
  const patientId = num(fd, "patientId");
  if (!Number.isInteger(patientId)) return;
  const title = str(fd, "title") || "Plan terapije";
  const [row] = await db
    .insert(treatmentPlans)
    .values({
      patientId,
      doctorId: s.id,
      token: randomBytes(18).toString("base64url"),
      title: title.slice(0, 120),
      validUntil: addDays(nowInClinic().date, 60),
    })
    .returning({ id: treatmentPlans.id });
  await audit(s, "create", "plan", { entityId: row.id, patientId });
  redirect(`/admin/planovi/${row.id}`);
}

export async function updatePlanAction(fd: FormData) {
  const s = await requireSession();
  const id = num(fd, "id");
  const validUntil = str(fd, "validUntil");
  const [p] = await db.select().from(treatmentPlans).where(eq(treatmentPlans.id, id));
  if (!p) return;
  await db
    .update(treatmentPlans)
    .set({
      title: (str(fd, "title") || p.title).slice(0, 120),
      note: str(fd, "note").slice(0, 2000) || null,
      validUntil: isValidDate(validUntil) ? validUntil : p.validUntil,
      updatedAt: nowIso(),
    })
    .where(eq(treatmentPlans.id, id));
  await audit(s, "update", "plan", { entityId: id, patientId: p.patientId });
  refresh(id, p.patientId);
}

export async function addPlanItemAction(fd: FormData) {
  const s = await requireSession();
  const planId = num(fd, "planId");
  const [p] = await db.select().from(treatmentPlans).where(eq(treatmentPlans.id, planId));
  if (!p) return;
  const serviceId = num(fd, "serviceId");
  const quantity = Math.max(1, Math.round(num(fd, "quantity") || 1));
  const unitPrice = Math.max(0, Math.round(num(fd, "unitPrice") || 0));
  const discountPct = Math.min(100, Math.max(0, Math.round(num(fd, "discountPct") || 0)));
  const phase = Math.min(9, Math.max(1, Math.round(num(fd, "phase") || 1)));
  let description = str(fd, "description");
  if (!description && Number.isInteger(serviceId)) {
    const [svc] = await db.select({ name: services.nameSr }).from(services).where(eq(services.id, serviceId));
    description = svc?.name ?? "";
  }
  if (!description) return;
  const [{ maxSort }] = await db.select({ maxSort: sql<number>`coalesce(max(${planItems.sortOrder}), 0)` }).from(planItems).where(eq(planItems.planId, planId));
  await db.insert(planItems).values({
    planId,
    phase,
    serviceId: Number.isInteger(serviceId) ? serviceId : null,
    description: description.slice(0, 200),
    tooth: str(fd, "tooth").slice(0, 40) || null,
    quantity,
    unitPrice,
    discountPct,
    total: Math.round(unitPrice * quantity * (1 - discountPct / 100)),
    sortOrder: maxSort + 1,
  });
  await db.update(treatmentPlans).set({ updatedAt: nowIso() }).where(eq(treatmentPlans.id, planId));
  await audit(s, "update", "plan", { entityId: planId, patientId: p.patientId, detail: `stavka: ${description}` });
  refresh(planId, p.patientId);
}

export async function deletePlanItemAction(fd: FormData) {
  const s = await requireSession();
  const id = num(fd, "id");
  const [it] = await db.select().from(planItems).where(eq(planItems.id, id));
  if (!it || it.treatmentId != null) return; // urađena stavka ostaje (vezana je za rad i zaduženje)
  const [p] = await db.select().from(treatmentPlans).where(eq(treatmentPlans.id, it.planId));
  await db.delete(planItems).where(eq(planItems.id, id));
  await audit(s, "update", "plan", { entityId: it.planId, patientId: p?.patientId, detail: `obrisana stavka: ${it.description}` });
  refresh(it.planId, p?.patientId);
}

export async function setPlanStatusAction(fd: FormData) {
  const s = await requireSession();
  const id = num(fd, "id");
  const status = str(fd, "status");
  if (!["draft", "offered", "accepted", "declined", "done"].includes(status)) return;
  const [p] = await db.select().from(treatmentPlans).where(eq(treatmentPlans.id, id));
  if (!p) return;
  await db
    .update(treatmentPlans)
    .set({
      status,
      offeredAt: status === "offered" ? (p.offeredAt ?? nowIso()) : p.offeredAt,
      decidedAt: status === "accepted" || status === "declined" ? nowIso() : p.decidedAt,
      updatedAt: nowIso(),
    })
    .where(eq(treatmentPlans.id, id));
  await audit(s, "update", "plan", { entityId: id, patientId: p.patientId, detail: `status: ${status}` });
  refresh(id, p.patientId);
}

/** Ponuda poslata preko WhatsApp-a iz admina (dugme otvara poruku i beleži slanje). */
export async function markPlanOfferedAction(planId: number) {
  const s = await requireSession();
  const [p] = await db.select().from(treatmentPlans).where(eq(treatmentPlans.id, Number(planId)));
  if (!p) return;
  if (p.status === "draft") {
    await db.update(treatmentPlans).set({ status: "offered", offeredAt: nowIso(), updatedAt: nowIso() }).where(eq(treatmentPlans.id, p.id));
    await audit(s, "update", "plan", { entityId: p.id, patientId: p.patientId, detail: "poslat pacijentu" });
  }
  refresh(p.id, p.patientId);
}

/** Urađena stavka plana → rad (zaduženje pacijenta), jednim klikom posle intervencije. */
export async function planItemToTreatmentAction(fd: FormData) {
  const s = await requireSession();
  const id = num(fd, "id");
  const [it] = await db.select().from(planItems).where(eq(planItems.id, id));
  if (!it || it.treatmentId != null) return;
  const [p] = await db.select().from(treatmentPlans).where(eq(treatmentPlans.id, it.planId));
  if (!p) return;
  const [t] = await db
    .insert(treatments)
    .values({
      patientId: p.patientId,
      appointmentId: null,
      doctorId: s.id,
      serviceId: it.serviceId,
      description: it.description,
      tooth: it.tooth,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      discountPct: it.discountPct,
      total: it.total,
      date: nowInClinic().date,
    })
    .returning({ id: treatments.id });
  await db.update(planItems).set({ treatmentId: t.id }).where(eq(planItems.id, id));
  // Sve stavke urađene → plan završen
  const rest = await db.select({ id: planItems.id }).from(planItems).where(and(eq(planItems.planId, p.id), sql`${planItems.treatmentId} is null`));
  if (rest.length === 0) await db.update(treatmentPlans).set({ status: "done", updatedAt: nowIso() }).where(eq(treatmentPlans.id, p.id));
  await audit(s, "create", "treatment", { entityId: t.id, patientId: p.patientId, detail: `iz plana: ${it.description}` });
  refresh(p.id, p.patientId);
  revalidatePath("/admin", "layout");
}

export async function deletePlanAction(fd: FormData) {
  const s = await requireSession();
  const id = num(fd, "id");
  const [p] = await db.select().from(treatmentPlans).where(eq(treatmentPlans.id, id));
  if (!p) return;
  const done = await db.select({ id: planItems.id }).from(planItems).where(and(eq(planItems.planId, id), sql`${planItems.treatmentId} is not null`));
  if (done.length) return; // plan sa urađenim stavkama se ne briše (vezan je za zaduženje)
  const items = await db.select({ id: planItems.id }).from(planItems).where(eq(planItems.planId, id));
  if (items.length) await db.delete(planItems).where(inArray(planItems.id, items.map((i) => i.id)));
  await db.delete(treatmentPlans).where(eq(treatmentPlans.id, id));
  await audit(s, "delete", "plan", { entityId: id, patientId: p.patientId, detail: p.title });
  refresh(undefined, p.patientId);
  redirect(`/admin/pacijenti/${p.patientId}`);
}
