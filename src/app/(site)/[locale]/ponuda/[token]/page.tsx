import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarClock, UserRound } from "@/components/site/icons";
import { OfferActions } from "@/components/booking/OfferActions";
import { LogoMark } from "@/components/site/Logo";
import { clinic, telLink, waLink } from "@/content/clinic";
import { fmtNumber } from "@/lib/format";
import { isLocale, type Locale } from "@/lib/i18n";
import { planByToken } from "@/lib/plans";
import { doctorTitle } from "@/lib/site";
import { fmtDateLong, nowInClinic, stampToClinic } from "@/lib/time";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; token: string }> };

const T = {
  sr: {
    title: "Plan terapije",
    patient: "Pacijent",
    doctor: "Doktor",
    created: "Datum",
    valid: "Ponuda važi do",
    phase: "Faza",
    tooth: "zub",
    qty: "Kol.",
    price: "Cena",
    discount: "Popust",
    total: "Ukupno",
    grand: "Ukupno za ceo plan",
    phaseTotal: "Ukupno za fazu",
    note: "Napomena lekara",
    disclaimer:
      "Plan je okviran i može se promeniti posle pregleda ili snimka. Cene su u dinarima; pre svake faze potvrđujemo šta se radi i koliko košta. Plaćanje se dogovara u ordinaciji.",
    accept: "Prihvatam plan terapije",
    accepted: "Plan je prihvaćen. Javićemo vam se da zakažemo prvu fazu.",
    acceptedNote: "Prihvaćeno",
    question: "Imate pitanje?",
    print: "Štampaj / PDF",
    error: "Plan trenutno ne može da se prihvati. Pozovite nas.",
    expired: "Ponuda je istekla. Pozovite nas da proverimo plan i cene.",
    declined: "Plan je označen kao odbijen. Ako ste se predomislili, pozovite nas.",
    done: "Plan je završen. Hvala na poverenju!",
    wa: "Dobar dan, imam pitanje u vezi sa planom terapije.",
  },
  en: {
    title: "Treatment plan",
    patient: "Patient",
    doctor: "Dentist",
    created: "Date",
    valid: "Offer valid until",
    phase: "Phase",
    tooth: "tooth",
    qty: "Qty",
    price: "Price",
    discount: "Discount",
    total: "Total",
    grand: "Total for the whole plan",
    phaseTotal: "Phase total",
    note: "Dentist's note",
    disclaimer:
      "This plan is an estimate and may change after an examination or X-ray. Prices are in Serbian dinars (RSD); before each phase we confirm what will be done and the cost. Payment is arranged at the clinic.",
    accept: "I accept the treatment plan",
    accepted: "The plan has been accepted. We'll contact you to book the first phase.",
    acceptedNote: "Accepted",
    question: "Any questions?",
    print: "Print / PDF",
    error: "The plan can't be accepted right now. Please call us.",
    expired: "This offer has expired. Please call us to review the plan and prices.",
    declined: "This plan is marked as declined. If you've changed your mind, please call us.",
    done: "This plan is complete. Thank you for your trust!",
    wa: "Hello, I have a question about my treatment plan.",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return { title: T[isLocale(locale) ? locale : "sr"].title, robots: { index: false, follow: false } };
}

/** Ponuda pacijentu: plan terapije po fazama sa cenama, koji pacijent prihvata jednim dodirom (link je tajan). */
export default async function OfferPage({ params }: Props) {
  const { locale: l, token } = await params;
  const locale = (isLocale(l) ? l : "sr") as Locale;
  const t = T[locale];
  const data = await planByToken(token);
  if (!data || data.plan.status === "draft" || data.items.length === 0) notFound();
  const { plan, patient, doctorName, items, totals } = data;
  const today = nowInClinic().date;
  const expired = !!plan.validUntil && plan.validUntil < today && plan.status === "offered";
  const created = stampToClinic(plan.offeredAt ?? plan.createdAt)?.date ?? today;
  const money = (n: number) => `${fmtNumber(n, locale)} RSD`;
  const phases = [...new Set(items.map((i) => i.phase))].sort((a, b) => a - b);

  return (
    <section className="bg-linear-to-b from-brand-50 to-white print:bg-white">
      <div className="container-page max-w-3xl py-10 md:py-14 print:py-0">
        <div className="card overflow-hidden print:border-0 print:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <LogoMark className="h-11 w-11" />
              <div>
                <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">{clinic.name}</p>
                <h1 className="text-2xl font-semibold text-ink">{t.title}</h1>
              </div>
            </div>
            {plan.status === "accepted" && <span className="badge bg-green-50 px-3 py-1 text-green-800">{t.acceptedNote}</span>}
          </div>

          <div className="grid gap-3 border-b border-slate-100 p-6 text-[15px] sm:grid-cols-2 sm:p-8">
            <p className="font-semibold text-ink sm:col-span-2">{plan.title}</p>
            <p className="flex items-center gap-2 text-slate-700">
              <UserRound className="h-4 w-4 text-brand-600" /> {t.patient}: <strong>{patient.fullName}</strong>
            </p>
            {doctorName && (
              <p className="flex items-center gap-2 text-slate-700">
                <UserRound className="h-4 w-4 text-brand-600" /> {t.doctor}: <strong>{doctorTitle(doctorName, locale)}</strong>
              </p>
            )}
            <p className="flex items-center gap-2 text-slate-700">
              <CalendarClock className="h-4 w-4 text-brand-600" /> {t.created}: {fmtDateLong(created, locale)}
            </p>
            {plan.validUntil && (
              <p className={`flex items-center gap-2 ${expired ? "font-semibold text-red-700" : "text-slate-700"}`}>
                <CalendarClock className="h-4 w-4 text-brand-600" /> {t.valid}: {fmtDateLong(plan.validUntil, locale)}
              </p>
            )}
          </div>

          <div className="grid gap-6 p-6 sm:p-8">
            {phases.map((ph) => {
              const list = items.filter((i) => i.phase === ph);
              const sub = list.reduce((s, i) => s + i.total, 0);
              return (
                <div key={ph}>
                  {phases.length > 1 && (
                    <p className="mb-2 text-sm font-bold tracking-wide text-brand-700 uppercase">
                      {t.phase} {ph}
                    </p>
                  )}
                  <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
                    {list.map((i) => (
                      <li key={i.id} className="flex items-start justify-between gap-4 px-4 py-3 text-[15px]">
                        <span className="min-w-0">
                          <span className="block font-semibold text-ink">
                            {i.description}
                            {i.tooth && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-600">{t.tooth} {i.tooth}</span>}
                          </span>
                          <span className="block text-sm text-slate-500">
                            {i.quantity} × {money(i.unitPrice)}
                            {i.discountPct ? ` · ${t.discount} ${i.discountPct}%` : ""}
                          </span>
                        </span>
                        <strong className="shrink-0 whitespace-nowrap text-ink tabular-nums">{money(i.total)}</strong>
                      </li>
                    ))}
                  </ul>
                  {phases.length > 1 && (
                    <p className="mt-2 text-right text-sm text-slate-600">
                      {t.phaseTotal}: <strong className="text-ink">{money(sub)}</strong>
                    </p>
                  )}
                </div>
              );
            })}
            <p className="flex items-center justify-between rounded-2xl bg-brand-50 px-5 py-4 text-lg">
              <span className="font-bold text-brand-900">{t.grand}</span>
              <strong className="text-brand-900 tabular-nums">{money(totals.total)}</strong>
            </p>
            {plan.note && (
              <div className="rounded-2xl bg-slate-50 p-4 text-[15px]">
                <p className="font-bold text-ink">{t.note}</p>
                <p className="mt-1 whitespace-pre-line text-slate-700">{plan.note}</p>
              </div>
            )}
            <p className="text-sm leading-relaxed text-slate-500">{t.disclaimer}</p>

            {plan.status === "declined" && <p className="rounded-2xl bg-amber-50 p-4 text-amber-900">{t.declined}</p>}
            {plan.status === "done" && <p className="rounded-2xl bg-brand-50 p-4 text-brand-900">{t.done}</p>}
            {expired && <p className="rounded-2xl bg-amber-50 p-4 text-amber-900">{t.expired}</p>}
            <OfferActions
              token={plan.token}
              canAccept={plan.status === "offered" && !expired}
              accepted={plan.status === "accepted"}
              labels={{ accept: t.accept, accepted: t.accepted, question: t.question, print: t.print, error: t.error }}
              telHref={telLink}
              phone={clinic.phoneDisplay}
              waHref={waLink(t.wa)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
