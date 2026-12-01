import type { Metadata } from "next";
import Link from "next/link";
import { and, eq, gte, lte, sql } from "drizzle-orm";
import { ArrowLeft, Lightbulb } from "lucide-react";
import { PrintButton } from "@/components/admin/CopyText";
import { rsd } from "@/components/admin/ui";
import { LogoMark } from "@/components/site/Logo";
import { clinic } from "@/content/clinic";
import { db } from "@/db";
import { appointments, callbackRequests, services, treatmentPlans } from "@/db/schema";
import { periodKpis } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { smsEnabled } from "@/lib/features";
import { fmtNumber } from "@/lib/format";
import { getReviews } from "@/lib/google-reviews";
import { fmtMonthYear, monthRange, nowInClinic, shiftMonth } from "@/lib/time";

export const metadata: Metadata = { title: "Mesečni izveštaj" };

type Props = { searchParams: Promise<{ m?: string }> };

const SOURCE_LABEL: Record<string, string> = { google: "Google", instagram: "Instagram", facebook: "Facebook", bing: "Bing", direct: "Direktno / nepoznato" };

/** Izveštaj za vlasnika na jednoj strani: kako je mesec prošao, odakle dolaze pacijenti i šta uraditi sledeće. */
export default async function MonthlyReportPage({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const now = nowInClinic();
  const ym = sp.m && /^\d{4}-(0[1-9]|1[0-2])$/.test(sp.m) ? sp.m : shiftMonth(now.date.slice(0, 7), -1);
  const { from, to } = monthRange(ym);
  const prevYm = shiftMonth(ym, -1);
  const prevRange = monthRange(prevYm);
  const inMonth = (col: typeof appointments.date) => and(gte(col, from), lte(col, to));

  const [cur, prev, sources, topServices, [{ callbacks }], [{ asked }], plans, rv] = await Promise.all([
    periodKpis(from, to, null),
    periodKpis(prevRange.from, prevRange.to, null),
    db
      .select({ src: sql<string>`coalesce(${appointments.srcSource}, 'direct')`, n: sql<number>`count(*)` })
      .from(appointments)
      .where(and(eq(appointments.source, "online"), sql`substr(${appointments.createdAt}, 1, 7) = ${ym}`))
      .groupBy(sql`coalesce(${appointments.srcSource}, 'direct')`)
      .orderBy(sql`count(*) desc`),
    db
      .select({ name: services.nameSr, n: sql<number>`count(*)` })
      .from(appointments)
      .innerJoin(services, eq(appointments.serviceId, services.id))
      .where(and(inMonth(appointments.date), sql`${appointments.status} in ('confirmed', 'completed')`))
      .groupBy(services.nameSr)
      .orderBy(sql`count(*) desc`)
      .limit(5),
    db.select({ callbacks: sql<number>`count(*)` }).from(callbackRequests).where(sql`substr(${callbackRequests.createdAt}, 1, 7) = ${ym}`),
    db.select({ asked: sql<number>`count(*)` }).from(appointments).where(sql`substr(${appointments.reviewRequestSentAt}, 1, 7) = ${ym}`),
    db
      .select({ status: treatmentPlans.status, n: sql<number>`count(*)` })
      .from(treatmentPlans)
      .where(sql`substr(coalesce(${treatmentPlans.offeredAt}, ${treatmentPlans.createdAt}), 1, 7) = ${ym}`)
      .groupBy(treatmentPlans.status),
    getReviews("sr"),
  ]);

  const planCount = (st: string) => plans.find((p) => p.status === st)?.n ?? 0;
  const offered = plans.filter((p) => p.status !== "draft").reduce((sum, p) => sum + p.n, 0);
  const noShowRate = cur.completed + cur.noShow ? cur.noShow / (cur.completed + cur.noShow) : 0;
  const delta = (a: number, b: number) => (b ? `${a >= b ? "+" : ""}${Math.round(((a - b) / b) * 100)}%` : "—");

  const tips: string[] = [];
  if (cur.unmarked > 0) tips.push(`Označite ishod za ${cur.unmarked} prošlih termina (početna strana admina): od toga zavise molbe za recenziju i pozivi na kontrolu.`);
  if (noShowRate > 0.1) tips.push(smsEnabled ? "Nedolazaka je više od 10%: pozovite pacijente koji nisu potvrdili dolazak dan pre termina." : "Nedolazaka je više od 10%: uključite SMS podsetnike sa „Potvrđujem dolazak“ (Infobip).");
  if (cur.completed > 0 && asked < cur.completed * 0.5) tips.push(`Molbe za recenziju poslate su za ${asked} od ${cur.completed} završenih termina. Šaljite ih sa početne strane admina, dok je poseta sveža.`);
  if (cur.onlineShare < 0.3) tips.push("Manje od 30% termina je zakazano online: postavite link za zakazivanje na Google profil i Instagram.");
  if (planCount("offered") > 0) tips.push(`${planCount("offered")} ponuda čeka odgovor: pogledajte „Pozivi“ → „Ponuda poslata, bez odgovora“.`);
  if (tips.length === 0) tips.push("Mesec je prošao bez većih upozorenja. Nastavite sa molbama za recenziju i redovnim objavama na Google profilu.");

  const tiles = [
    { label: "Naplaćeno", value: rsd(cur.revenue), sub: `${delta(cur.revenue, prev.revenue)} u odnosu na ${fmtMonthYear(prevYm, "sr")}` },
    { label: "Termini", value: fmtNumber(cur.booked), sub: `${delta(cur.booked, prev.booked)} · online ${Math.round(cur.onlineShare * 100)}%` },
    { label: "Novi pacijenti", value: fmtNumber(cur.newPatients), sub: delta(cur.newPatients, prev.newPatients) },
    { label: "Nedolasci", value: `${Math.round(noShowRate * 100)}%`, sub: `${cur.noShow} od ${cur.completed + cur.noShow}` },
    { label: "Ocena na Google-u", value: `${String(Math.round(rv.rating * 10) / 10).replace(".", ",")} ★`, sub: `${rv.count} recenzija${rv.live ? "" : " (poslednja provera)"}` },
    { label: "Molbe za recenziju", value: fmtNumber(asked), sub: "poslato ovog meseca" },
    { label: "Ponude (planovi terapije)", value: fmtNumber(offered), sub: `prihvaćeno ${planCount("accepted") + planCount("done")}` },
    { label: "Zahtevi „Pozovite me“", value: fmtNumber(callbacks), sub: "sa sajta" },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
        <Link href="/admin/izvestaji" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> Izveštaji
        </Link>
        <div className="flex items-center gap-2">
          <Link href={`/admin/izvestaji/mesecni?m=${prevYm}`} className="btn btn-sm btn-outline">
            ← {fmtMonthYear(prevYm, "sr")}
          </Link>
          <PrintButton label="Štampaj / PDF" />
        </div>
      </div>

      <div className="card p-6 sm:p-8 print:border-0 print:p-0 print:shadow-none">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <LogoMark className="h-11 w-11" />
          <div>
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">{clinic.name}</p>
            <h1 className="text-2xl font-extrabold text-ink first-letter:uppercase">Mesečni izveštaj: {fmtMonthYear(ym, "sr")}</h1>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {tiles.map((t) => (
            <div key={t.label} className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">{t.label}</p>
              <p className="mt-1 text-xl font-extrabold text-ink tabular-nums">{t.value}</p>
              <p className="mt-0.5 text-xs text-slate-500">{t.sub}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-sm font-bold tracking-wide text-slate-500 uppercase">Odakle dolaze online termini</h2>
            {sources.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">Ovog meseca nije bilo online zakazivanja.</p>
            ) : (
              <ul className="mt-2 grid gap-1.5 text-sm">
                {sources.map((r) => (
                  <li key={r.src} className="flex justify-between gap-3">
                    <span className="text-ink">{SOURCE_LABEL[r.src] ?? r.src}</span>
                    <strong className="tabular-nums">{r.n}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-wide text-slate-500 uppercase">Najčešće usluge</h2>
            {topServices.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">Nema podataka.</p>
            ) : (
              <ul className="mt-2 grid gap-1.5 text-sm">
                {topServices.map((r) => (
                  <li key={r.name} className="flex justify-between gap-3">
                    <span className="text-ink">{r.name}</span>
                    <strong className="tabular-nums">{r.n}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-amber-50 p-5">
          <h2 className="flex items-center gap-2 font-extrabold text-amber-900">
            <Lightbulb className="h-5 w-5" /> Preporuke za sledeći mesec
          </h2>
          <ul className="mt-2 grid list-disc gap-1.5 pl-5 text-sm text-amber-900">
            {tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
