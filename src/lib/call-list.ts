import "server-only";
import { and, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { appointments, contactLog, patients, payments, services, treatmentPlans, treatments } from "@/db/schema";
import { addDays, diffDays, nowInClinic, stampToClinic } from "@/lib/time";

export type CallReason = "recall" | "plan" | "offer" | "ortho" | "debt";
export type CallItem = {
  patientId: number;
  name: string;
  phone: string;
  reason: CallReason;
  detail: string;
  /** veće = hitnije (npr. broj dana kašnjenja) */
  weight: number;
  planToken?: string;
  amount?: number;
};

export const REASON_LABEL: Record<CallReason, string> = {
  recall: "Kontrola na 6 meseci je istekla",
  plan: "Prihvaćen plan, nema zakazanog termina",
  offer: "Ponuda poslata, bez odgovora",
  ortho: "Kontrola aparatića kasni",
  debt: "Neizmiren dug",
};

/** Koliko dana posle razgovora pacijent ne dolazi ponovo na listu (po ishodu razgovora). */
const HIDE_DAYS: Record<string, number> = { booked: 30, declined: 180, no_answer: 3, later: 14 };

/**
 * Lista za pozivanje: pacijenti kojima je istekla kontrola, prihvaćeni planovi bez termina, ponude bez
 * odgovora, ortodontske kontrole koje kasne i dugovanja. Zabeleženi razgovor sklanja pacijenta sa liste
 * na neko vreme, da isti čovek ne bude zvan dva puta.
 */
export async function callList(): Promise<Record<CallReason, CallItem[]>> {
  const today = nowInClinic().date;
  const [pts, lastDone, upcomingRows, orthoLast, contacts, plans, charged, paid] = await Promise.all([
    db.select({ id: patients.id, name: patients.fullName, phone: patients.phone }).from(patients).where(isNull(patients.anonymizedAt)),
    db
      .select({ pid: appointments.patientId, last: sql<string>`max(${appointments.date})` })
      .from(appointments)
      .where(eq(appointments.status, "completed"))
      .groupBy(appointments.patientId),
    db
      .selectDistinct({ pid: appointments.patientId })
      .from(appointments)
      .where(and(inArray(appointments.status, ["confirmed", "pending"]), or(isNull(appointments.date), sql`${appointments.date} >= ${today}`))),
    db
      .select({ pid: appointments.patientId, last: sql<string>`max(${appointments.date})` })
      .from(appointments)
      .innerJoin(services, eq(appointments.serviceId, services.id))
      .where(and(eq(appointments.status, "completed"), eq(services.category, "ortodoncija"), sql`${appointments.date} >= ${addDays(today, -365)}`))
      .groupBy(appointments.patientId),
    db
      .select({ pid: contactLog.patientId, reason: contactLog.reason, outcome: contactLog.outcome, at: contactLog.createdAt })
      .from(contactLog)
      .where(sql`${contactLog.createdAt} >= datetime('now', '-200 days')`),
    db.select().from(treatmentPlans).where(inArray(treatmentPlans.status, ["accepted", "offered"])),
    db.select({ pid: treatments.patientId, v: sql<number>`sum(${treatments.total})` }).from(treatments).groupBy(treatments.patientId),
    db
      .select({ pid: payments.patientId, v: sql<number>`sum(${payments.amount})`, last: sql<string>`max(${payments.date})` })
      .from(payments)
      .groupBy(payments.patientId),
  ]);

  const byId = new Map(pts.map((p) => [p.id, p]));
  const upcoming = new Set(upcomingRows.map((r) => r.pid));
  // Poslednji razgovor po pacijentu i razlogu → da li je još „sklonjen“ sa liste
  const hidden = new Set<string>();
  for (const c of contacts) {
    const at = stampToClinic(c.at)?.date;
    if (at && diffDays(at, today) < (HIDE_DAYS[c.outcome] ?? 14)) hidden.add(`${c.pid}:${c.reason}`);
  }
  const visible = (pid: number, reason: CallReason) => byId.has(pid) && !hidden.has(`${pid}:${reason}`);
  const item = (pid: number, reason: CallReason, detail: string, weight: number, extra: Partial<CallItem> = {}): CallItem => {
    const p = byId.get(pid)!;
    return { patientId: pid, name: p.name, phone: p.phone, reason, detail, weight, ...extra };
  };

  const recall: CallItem[] = [];
  for (const r of lastDone) {
    const days = diffDays(r.last, today);
    if (days >= 180 && days <= 730 && !upcoming.has(r.pid) && visible(r.pid, "recall")) {
      recall.push(item(r.pid, "recall", `Poslednja poseta pre ${Math.round(days / 30)} meseci`, days));
    }
  }

  const ortho: CallItem[] = [];
  for (const r of orthoLast) {
    const days = diffDays(r.last, today);
    if (days >= 42 && !upcoming.has(r.pid) && visible(r.pid, "ortho")) ortho.push(item(r.pid, "ortho", `Poslednja ortodontska poseta pre ${days} dana`, days));
  }

  const plan: CallItem[] = [];
  const offer: CallItem[] = [];
  for (const p of plans) {
    if (p.status === "accepted" && !upcoming.has(p.patientId) && visible(p.patientId, "plan")) {
      const at = stampToClinic(p.decidedAt ?? p.updatedAt ?? p.createdAt)?.date ?? today;
      plan.push(item(p.patientId, "plan", `„${p.title}“, prihvaćen pre ${diffDays(at, today)} dana`, diffDays(at, today) + 100, { planToken: p.token }));
    }
    if (p.status === "offered" && p.offeredAt) {
      const at = stampToClinic(p.offeredAt)?.date ?? today;
      const days = diffDays(at, today);
      if (days >= 5 && visible(p.patientId, "offer")) offer.push(item(p.patientId, "offer", `„${p.title}“, poslato pre ${days} dana`, days, { planToken: p.token }));
    }
  }

  const paidMap = new Map(paid.map((r) => [r.pid, r]));
  const debt: CallItem[] = [];
  for (const c of charged) {
    const pay = paidMap.get(c.pid);
    const amount = c.v - (pay?.v ?? 0);
    const lastPay = pay?.last ?? null;
    if (amount > 0 && (!lastPay || diffDays(lastPay, today) >= 30) && visible(c.pid, "debt")) {
      debt.push(item(c.pid, "debt", lastPay ? `Poslednja uplata pre ${diffDays(lastPay, today)} dana` : "Bez uplata", amount, { amount }));
    }
  }

  const sort = (a: CallItem[]) => a.sort((x, y) => y.weight - x.weight).slice(0, 50);
  return { plan: sort(plan), offer: sort(offer), recall: sort(recall), ortho: sort(ortho), debt: sort(debt) };
}
