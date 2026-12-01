"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { patients, treatmentPlans } from "@/db/schema";
import { sendEmail } from "@/lib/email";
import { sendSms } from "@/lib/sms";
import { absoluteUrl } from "@/lib/site";
import { nowInClinic } from "@/lib/time";

const nowIso = () => new Date().toISOString();

/** Pacijent prihvata ponudu na stranici /ponuda/<token> (bez prijave: link je tajan, kao link termina). */
export async function acceptOffer(token: string): Promise<{ ok: true } | { ok: false }> {
  try {
    const [p] = await db.select().from(treatmentPlans).where(eq(treatmentPlans.token, String(token)));
    if (!p || !["offered", "draft"].includes(p.status)) return { ok: false };
    if (p.validUntil && p.validUntil < nowInClinic().date) return { ok: false };
    await db.update(treatmentPlans).set({ status: "accepted", decidedAt: nowIso(), updatedAt: nowIso() }).where(eq(treatmentPlans.id, p.id));
    const [pt] = await db.select({ fullName: patients.fullName }).from(patients).where(eq(patients.id, p.patientId));
    const text = `Pacijent je prihvatio plan terapije: ${pt?.fullName ?? ""}, „${p.title}“. Zakažite prvu fazu. ${absoluteUrl(`/admin/planovi/${p.id}`)}`;
    await Promise.all([
      process.env.CLINIC_NOTIFY_PHONE ? sendSms({ to: process.env.CLINIC_NOTIFY_PHONE, text, kind: "clinic_plan_accepted" }) : null,
      process.env.CLINIC_NOTIFY_EMAIL
        ? sendEmail({ to: process.env.CLINIC_NOTIFY_EMAIL, subject: `Prihvaćen plan terapije: ${pt?.fullName ?? ""}`, html: `<p>${text}</p>`, text, kind: "clinic_plan_accepted" })
        : null,
    ]);
    return { ok: true };
  } catch (e) {
    console.error("acceptOffer", e);
    return { ok: false };
  }
}

