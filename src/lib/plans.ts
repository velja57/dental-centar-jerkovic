import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { doctors, patients, planItems, treatmentPlans } from "@/db/schema";

export const PLAN_STATUS: Record<string, { label: string; cls: string }> = {
  draft: { label: "Nacrt", cls: "bg-slate-100 text-slate-700 ring-slate-200" },
  offered: { label: "Poslat pacijentu", cls: "bg-sky-50 text-sky-800 ring-sky-200" },
  accepted: { label: "Prihvaćen", cls: "bg-green-50 text-green-800 ring-green-200" },
  declined: { label: "Odbijen", cls: "bg-red-50 text-red-700 ring-red-200" },
  done: { label: "Završen", cls: "bg-brand-50 text-brand-800 ring-brand-200" },
};

export type PlanItemRow = typeof planItems.$inferSelect;

export function planTotals(items: PlanItemRow[]) {
  const phases = new Map<number, number>();
  for (const it of items) phases.set(it.phase, (phases.get(it.phase) ?? 0) + it.total);
  const total = items.reduce((s, it) => s + it.total, 0);
  const done = items.filter((it) => it.treatmentId != null).reduce((s, it) => s + it.total, 0);
  return { total, done, phases: [...phases.entries()].sort((a, b) => a[0] - b[0]) };
}

export async function plansForPatient(patientId: number) {
  const plans = await db.select().from(treatmentPlans).where(eq(treatmentPlans.patientId, patientId)).orderBy(desc(treatmentPlans.createdAt));
  if (plans.length === 0) return [];
  const items = await db.select().from(planItems).orderBy(asc(planItems.phase), asc(planItems.sortOrder), asc(planItems.id));
  return plans.map((p) => {
    const its = items.filter((i) => i.planId === p.id);
    return { plan: p, items: its, totals: planTotals(its) };
  });
}

async function loadPlan(where: ReturnType<typeof eq>) {
  const [row] = await db
    .select({ plan: treatmentPlans, patient: patients, doctorName: doctors.name })
    .from(treatmentPlans)
    .innerJoin(patients, eq(treatmentPlans.patientId, patients.id))
    .leftJoin(doctors, eq(treatmentPlans.doctorId, doctors.id))
    .where(where);
  if (!row) return null;
  const items = await db
    .select()
    .from(planItems)
    .where(eq(planItems.planId, row.plan.id))
    .orderBy(asc(planItems.phase), asc(planItems.sortOrder), asc(planItems.id));
  return { ...row, items, totals: planTotals(items) };
}

export const planDetail = (id: number) => loadPlan(eq(treatmentPlans.id, id));
export const planByToken = (token: string) => loadPlan(eq(treatmentPlans.token, token));
