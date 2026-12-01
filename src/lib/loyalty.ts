import "server-only";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { appointments, patientAccounts, patients, services } from "@/db/schema";
import { loyaltyEnabled } from "@/lib/features";
import { stampToClinic } from "@/lib/time";

/**
 * Klub Osmeh: svaka treća kontrola ili čišćenje kamenca (posle učlanjenja) jeftinija je za 20%.
 * Nagrađuje se prevencija, ne lečenje. Računa se posebno za svakog pacijenta na nalogu (i za decu).
 */
export const LOYALTY = {
  everyNth: 3,
  discountPct: 20,
  services: ["kontrolni-pregled", "uklanjanje-kamenca", "kamenac-peskiranje"],
};

export { loyaltyEnabled };

export type LoyaltyProgress = { patientId: number; name: string; visits: number; inCycle: number; nextDiscounted: boolean };

/** Napredak za pacijente na nalogu: broj završenih kontrola/čišćenja od učlanjenja i da li je sledeća sa popustom. */
export async function loyaltyProgress(accountId: number): Promise<LoyaltyProgress[]> {
  const [acc] = await db.select({ createdAt: patientAccounts.createdAt }).from(patientAccounts).where(eq(patientAccounts.id, accountId));
  if (!acc) return [];
  const since = stampToClinic(acc.createdAt)?.date ?? "0000-00-00";
  const pts = await db.select({ id: patients.id, name: patients.fullName }).from(patients).where(eq(patients.accountId, accountId));
  if (pts.length === 0) return [];
  const rows = await db
    .select({ pid: appointments.patientId, n: sql<number>`count(*)` })
    .from(appointments)
    .innerJoin(services, eq(appointments.serviceId, services.id))
    .where(
      and(
        inArray(appointments.patientId, pts.map((p) => p.id)),
        eq(appointments.status, "completed"),
        inArray(services.slug, LOYALTY.services),
        gte(appointments.date, since),
      ),
    )
    .groupBy(appointments.patientId);
  return pts.map((p) => {
    const visits = rows.find((r) => r.pid === p.id)?.n ?? 0;
    const inCycle = visits % LOYALTY.everyNth;
    return { patientId: p.id, name: p.name, visits, inCycle, nextDiscounted: inCycle === LOYALTY.everyNth - 1 };
  });
}

/**
 * Za admin: da li ovaj termin donosi popust (pacijent je član, usluga je kontrola/čišćenje i ovo je treća
 * takva poseta od učlanjenja). Vraća procenat popusta ili null.
 */
export async function loyaltyDiscountFor(appointmentId: number): Promise<number | null> {
  if (!loyaltyEnabled) return null;
  const [a] = await db
    .select({ id: appointments.id, pid: appointments.patientId, date: appointments.date, slug: services.slug, accountId: patients.accountId, joined: patientAccounts.createdAt })
    .from(appointments)
    .innerJoin(services, eq(appointments.serviceId, services.id))
    .innerJoin(patients, eq(appointments.patientId, patients.id))
    .leftJoin(patientAccounts, eq(patients.accountId, patientAccounts.id))
    .where(eq(appointments.id, appointmentId));
  if (!a || !a.accountId || !a.joined || !a.date || !LOYALTY.services.includes(a.slug)) return null;
  const since = stampToClinic(a.joined)?.date ?? "0000-00-00";
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)` })
    .from(appointments)
    .innerJoin(services, eq(appointments.serviceId, services.id))
    .where(
      and(
        eq(appointments.patientId, a.pid),
        eq(appointments.status, "completed"),
        inArray(services.slug, LOYALTY.services),
        gte(appointments.date, since),
        sql`(${appointments.date} < ${a.date} or (${appointments.date} = ${a.date} and ${appointments.id} < ${a.id}))`,
      ),
    );
  return n % LOYALTY.everyNth === LOYALTY.everyNth - 1 ? LOYALTY.discountPct : null;
}
