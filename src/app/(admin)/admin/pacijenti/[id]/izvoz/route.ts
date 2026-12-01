import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { appointments, contactLog, patients, payments, planItems, services, treatmentPlans, treatments } from "@/db/schema";
import { audit } from "@/lib/audit";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Svi podaci jednog pacijenta (pravo na pristup i prenosivost podataka), samo za administratora. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s || s.role !== "admin") return new Response("Forbidden", { status: 403 });
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return new Response("Not found", { status: 404 });
  const [patient] = await db.select().from(patients).where(eq(patients.id, id));
  if (!patient) return new Response("Not found", { status: 404 });
  const [appts, trs, pays, plans, contacts, svcs] = await Promise.all([
    db.select().from(appointments).where(eq(appointments.patientId, id)),
    db.select().from(treatments).where(eq(treatments.patientId, id)),
    db.select().from(payments).where(eq(payments.patientId, id)),
    db.select().from(treatmentPlans).where(eq(treatmentPlans.patientId, id)),
    db.select().from(contactLog).where(eq(contactLog.patientId, id)),
    db.select({ id: services.id, name: services.nameSr }).from(services),
  ]);
  const items = plans.length ? await db.select().from(planItems).where(inArray(planItems.planId, plans.map((p) => p.id))) : [];
  const svcName = new Map(svcs.map((x) => [x.id, x.name]));
  // Tokeni (tajni linkovi) se ne izvoze: dokument može da završi u mejlu ili na tuđem računaru
  const body = {
    exportedAt: new Date().toISOString(),
    patient,
    appointments: appts.map(({ token: _t, ...a }) => ({ ...a, service: svcName.get(a.serviceId) ?? null })),
    treatments: trs,
    payments: pays,
    treatmentPlans: plans.map(({ token: _t, ...p }) => ({ ...p, items: items.filter((i) => i.planId === p.id) })),
    contacts,
  };
  await audit(s, "export", "patient", { entityId: id, patientId: id });
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="pacijent-${id}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
