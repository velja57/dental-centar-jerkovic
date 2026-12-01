import "server-only";
import { and, desc, eq, gte, inArray, isNull, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { appointments, patients } from "@/db/schema";
import { runBackup } from "@/lib/backup";
import { sendEmail } from "@/lib/email";
import { notifyAppointment } from "@/lib/notifications";
import { absoluteUrl } from "@/lib/site";
import { addDays, nowInClinic } from "@/lib/time";

/**
 * Dnevni poslovi (Vercel Cron jednom dnevno ili ručno iz admina):
 * 1) podsetnik dan pre termina, 2) molba za Google recenziju posle završenog termina,
 * 3) poziv na kontrolu 6 meseci posle poslednje posete.
 */
export async function runDailyJobs() {
  const now = nowInClinic();
  const iso = new Date().toISOString();
  const tomorrow = addDays(now.date, 1);

  // 1) Podsetnici za sutra
  const due = await db
    .select({ id: appointments.id })
    .from(appointments)
    .where(and(eq(appointments.date, tomorrow), eq(appointments.status, "confirmed"), isNull(appointments.reminderSentAt)));
  for (const a of due) {
    await notifyAppointment(a.id, "reminder");
    await db.update(appointments).set({ reminderSentAt: iso }).where(eq(appointments.id, a.id));
  }

  // 2) Molba za recenziju (termin u poslednjih 7 dana označen kao završen; osoblje ga često označi tek
  //    narednih dana) — svim pacijentima, bez biranja „zadovoljnih“
  //    (Google pravila), ali najviše jednom u 12 meseci po pacijentu: pacijent na terapiji
  //    (npr. mesečne kontrole aparatića) ne dobija molbu posle svake posete.
  const done = await db
    .select({ id: appointments.id, patientId: appointments.patientId })
    .from(appointments)
    .where(
      and(
        eq(appointments.status, "completed"),
        gte(appointments.date, addDays(now.date, -7)),
        lte(appointments.date, now.date),
        isNull(appointments.reviewRequestSentAt),
      ),
    );
  const yearAgo = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString();
  const asked = new Set<number>();
  let reviewRequests = 0;
  for (const a of done) {
    if (asked.has(a.patientId)) continue;
    asked.add(a.patientId);
    const [recent] = await db
      .select({ id: appointments.id })
      .from(appointments)
      .where(and(eq(appointments.patientId, a.patientId), gte(appointments.reviewRequestSentAt, yearAgo)))
      .limit(1);
    if (recent) continue;
    await notifyAppointment(a.id, "review_request");
    await db.update(appointments).set({ reviewRequestSentAt: iso }).where(eq(appointments.id, a.id));
    reviewRequests++;
  }

  // 3) Poziv na kontrolu: poslednja poseta pre ~6 meseci, nema zakazanih termina
  const lastVisits = await db
    .select({ patientId: appointments.patientId, last: sql<string>`max(${appointments.date})` })
    .from(appointments)
    .where(eq(appointments.status, "completed"))
    .groupBy(appointments.patientId)
    .having(sql`max(${appointments.date}) between ${addDays(now.date, -190)} and ${addDays(now.date, -180)}`);

  let recalls = 0;
  for (const v of lastVisits) {
    const [p] = await db.select().from(patients).where(eq(patients.id, v.patientId));
    if (!p?.email) continue;
    if (p.lastRecallAt && p.lastRecallAt > addDays(now.date, -150)) continue;
    const [upcoming] = await db
      .select({ id: appointments.id })
      .from(appointments)
      .where(and(eq(appointments.patientId, p.id), inArray(appointments.status, ["pending", "confirmed"])))
      .limit(1);
    if (upcoming) continue;
    const [lastAppt] = await db
      .select({ id: appointments.id })
      .from(appointments)
      .where(and(eq(appointments.patientId, p.id), eq(appointments.status, "completed")))
      .orderBy(desc(appointments.date))
      .limit(1);
    if (!lastAppt) continue;
    await notifyAppointment(lastAppt.id, "recall");
    await db.update(patients).set({ lastRecallAt: now.date }).where(eq(patients.id, p.id));
    recalls++;
  }

  // 4) Šifrovana rezervna kopija baze (privatno Vercel Blob skladište), jednom dnevno
  const backup = await runBackup();

  // 5) Prvog u mesecu: vlasniku link ka mesečnom izveštaju za prethodni mesec
  let monthlyReport = false;
  if (now.date.endsWith("-01") && process.env.CLINIC_NOTIFY_EMAIL) {
    const prev = addDays(now.date, -1).slice(0, 7);
    const url = absoluteUrl(`/admin/izvestaji/mesecni?m=${prev}`);
    await sendEmail({
      to: process.env.CLINIC_NOTIFY_EMAIL,
      subject: `Mesečni izveštaj ordinacije: ${prev}`,
      html: `<p>Mesečni izveštaj za ${prev} je spreman: <a href="${url}">${url}</a></p>`,
      text: `Mesečni izveštaj za ${prev} je spreman: ${url}`,
      kind: "clinic_monthly_report",
    });
    monthlyReport = true;
  }

  return { reminders: due.length, reviewRequests, recalls, backup: backup.ok ? backup.name : `preskočeno: ${backup.skipped}`, monthlyReport };
}
