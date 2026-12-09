import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, inArray } from "drizzle-orm";
import { CalendarCheck, CalendarPlus, FileText, Gift, LogOut, Smile } from "@/components/site/icons";
import { PatientLoginForm, PatientPasswordForm } from "@/components/booking/AccountForms";
import { db } from "@/db";
import { appointments, doctors, patients, services, treatmentPlans } from "@/db/schema";
import { logoutPatientAction, setMarketingAction } from "@/lib/account-actions";
import { isLocale, href, type Locale } from "@/lib/i18n";
import { LOYALTY, loyaltyEnabled, loyaltyProgress } from "@/lib/loyalty";
import { getPatientSession } from "@/lib/patient-auth";
import { doctorTitle } from "@/lib/site";
import { addDays, fmtDateLong, fmtDateMedium, minToTime, nowInClinic } from "@/lib/time";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ prijava?: string }> };

const T = {
  sr: {
    title: "Moj nalog",
    loginTitle: "Prijava u Klub Osmeh",
    loginText: "Prijavite se brojem telefona i lozinkom koju ste izabrali posle zakazivanja.",
    noAccount: "Nemate nalog? Nalog pravite jednim korakom posle zakazivanja termina: samo izaberete lozinku.",
    book: "Zakaži termin",
    hello: "Dobar dan",
    logout: "Odjava",
    club: "Klub Osmeh",
    clubNext: "Sledeća kontrola ili čišćenje kamenca je 20% jeftinije!",
    clubLeft: (n: number) => `Još ${n} ${n === 1 ? "kontrola" : "kontrole"} do 20% popusta`,
    clubRule: "Svaka treća kontrola ili čišćenje kamenca posle učlanjenja je 20% jeftinija. Popust se obračunava u ordinaciji.",
    bookCheckup: "Zakaži kontrolu",
    upcoming: "Predstojeći termini",
    none: "Nemate zakazanih termina.",
    manage: "Pomeri ili otkaži",
    past: "Prethodne posete",
    plans: "Planovi terapije",
    planOpen: "Pogledaj plan",
    recall: (d: string) => `Sledeća kontrola se preporučuje od ${d}.`,
    settings: "Podešavanja",
    marketingOn: "Primate obaveštenja o pogodnostima i akcijama.",
    marketingOff: "Ne primate obaveštenja o pogodnostima i akcijama.",
    turnOn: "Uključi obaveštenja",
    turnOff: "Isključi obaveštenja",
    family: "Članovi porodice na nalogu",
    familyHint: "Termin deteta (zakazan sa vašim brojem telefona) dodajete u nalog na njegovoj stranici termina ili zakazujete dok ste prijavljeni.",
  },
  en: {
    title: "My account",
    loginTitle: "Log in to the Smile Club",
    loginText: "Log in with your phone number and the password you chose after booking.",
    noAccount: "No account yet? You create one in a single step after booking: just choose a password.",
    book: "Book an appointment",
    hello: "Hello",
    logout: "Log out",
    club: "Smile Club",
    clubNext: "Your next check-up or scale & clean is 20% off!",
    clubLeft: (n: number) => `${n} more check-up${n === 1 ? "" : "s"} to 20% off`,
    clubRule: "Every third check-up or scale & clean after joining is 20% off. The discount is applied at the clinic.",
    bookCheckup: "Book a check-up",
    upcoming: "Upcoming appointments",
    none: "You have no upcoming appointments.",
    manage: "Reschedule or cancel",
    past: "Previous visits",
    plans: "Treatment plans",
    planOpen: "View plan",
    recall: (d: string) => `Your next check-up is recommended from ${d}.`,
    settings: "Settings",
    marketingOn: "You receive news about offers and benefits.",
    marketingOff: "You don't receive news about offers and benefits.",
    turnOn: "Turn on",
    turnOff: "Turn off",
    family: "Family members on this account",
    familyHint: "Add a child's appointment (booked with your phone number) from its appointment page, or book while logged in.",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return { title: T[isLocale(locale) ? locale : "sr"].title, robots: { index: false, follow: false } };
}

/** Nalog pacijenta: termini cele porodice, Klub Osmeh, planovi terapije, podešavanja. */
export default async function AccountPage({ params }: Props) {
  const l = (await params).locale;
  const locale = (isLocale(l) ? l : "sr") as Locale;
  const t = T[locale];
  const s = await getPatientSession();

  if (!s) {
    return (
      <section className="bg-linear-to-b from-brand-50 to-white">
        <div className="container-page max-w-md py-12 md:py-16">
          <div className="card p-6 sm:p-8">
            <Smile className="h-10 w-10 text-coral-600" />
            <h1 className="mt-4 text-2xl font-semibold text-ink">{t.loginTitle}</h1>
            <p className="mt-2 text-[15px] text-slate-600">{t.loginText}</p>
            <div className="mt-6">
              <PatientLoginForm locale={locale} />
            </div>
            <p className="mt-6 border-t border-slate-100 pt-5 text-sm text-slate-600">{t.noAccount}</p>
            <Link href={href(locale, "booking")} className="btn btn-outline mt-3 w-full">
              <CalendarPlus className="h-4 w-4" /> {t.book}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const today = nowInClinic().date;
  const members = await db.select({ id: patients.id, name: patients.fullName }).from(patients).where(eq(patients.accountId, s.id));
  const ids = members.map((m) => m.id);
  const [appts, plans, progress] = await Promise.all([
    ids.length
      ? db
          .select({ a: appointments, serviceSr: services.nameSr, serviceEn: services.nameEn, doctorName: doctors.name, patientName: patients.fullName })
          .from(appointments)
          .innerJoin(services, eq(appointments.serviceId, services.id))
          .innerJoin(patients, eq(appointments.patientId, patients.id))
          .leftJoin(doctors, eq(appointments.doctorId, doctors.id))
          .where(inArray(appointments.patientId, ids))
          .orderBy(desc(appointments.date), desc(appointments.startMin))
      : Promise.resolve([]),
    ids.length
      ? db
          .select()
          .from(treatmentPlans)
          .where(and(inArray(treatmentPlans.patientId, ids), inArray(treatmentPlans.status, ["offered", "accepted", "done"])))
          .orderBy(desc(treatmentPlans.createdAt))
      : Promise.resolve([]),
    loyaltyEnabled ? loyaltyProgress(s.id) : Promise.resolve([]),
  ]);
  const upcoming = appts
    .filter((r) => (r.a.status === "confirmed" || r.a.status === "pending") && (!r.a.date || r.a.date >= today))
    .reverse();
  const past = appts.filter((r) => r.a.status === "completed").slice(0, 10);
  const lastVisit = past[0]?.a.date ?? null;
  const multi = members.length > 1;
  const svc = (r: (typeof appts)[number]) => (locale === "sr" ? r.serviceSr : r.serviceEn);
  const bookHref = href(locale, "booking");

  return (
    <section className="bg-linear-to-b from-brand-50 to-white">
      <div className="container-page max-w-4xl py-10 md:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold tracking-wide text-slate-500 uppercase">{t.title}</p>
            <h1 className="mt-1 text-3xl font-semibold text-ink">
              {t.hello}, {s.name.split(/\s+/)[0]}!
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href={bookHref} className="btn btn-primary">
              <CalendarPlus className="h-4 w-4" /> {t.book}
            </Link>
            <form action={logoutPatientAction}>
              <input type="hidden" name="locale" value={locale} />
              <button type="submit" className="btn btn-ghost" aria-label={t.logout}>
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">{t.logout}</span>
              </button>
            </form>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-[1.3fr_1fr]">
          <div className="grid content-start gap-6">
            <div className="card p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
                <CalendarCheck className="h-5 w-5 text-brand-600" /> {t.upcoming}
              </h2>
              {upcoming.length === 0 ? (
                <p className="mt-3 text-[15px] text-slate-600">{t.none}</p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100">
                  {upcoming.map((r) => (
                    <li key={r.a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <span>
                        <span className="block font-bold text-ink">
                          {r.a.date && r.a.startMin != null ? `${fmtDateLong(r.a.date, locale)}, ${minToTime(r.a.startMin)}` : locale === "sr" ? "Zahtev čeka predlog termina" : "Request awaiting a time"}
                        </span>
                        <span className="block text-sm text-slate-500">
                          {svc(r)}
                          {r.doctorName ? ` · ${doctorTitle(r.doctorName, locale)}` : ""}
                          {multi ? ` · ${r.patientName}` : ""}
                        </span>
                      </span>
                      <Link href={href(locale, "appointment", r.a.token)} className="btn btn-sm btn-outline">
                        {t.manage}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {lastVisit && <p className="mt-4 text-sm text-slate-500">{t.recall(fmtDateMedium(addDays(lastVisit, 182), locale))}</p>}
            </div>

            {plans.length > 0 && (
              <div className="card p-6">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
                  <FileText className="h-5 w-5 text-brand-600" /> {t.plans}
                </h2>
                <ul className="mt-3 divide-y divide-slate-100">
                  {plans.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                      <span className="font-semibold text-ink">{p.title}</span>
                      <Link href={href(locale, "offer", p.token)} className="btn btn-sm btn-outline">
                        {t.planOpen}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {past.length > 0 && (
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-ink">{t.past}</h2>
                <ul className="mt-3 grid gap-2 text-[15px]">
                  {past.map((r) => (
                    <li key={r.a.id} className="flex justify-between gap-3">
                      <span className="text-ink">
                        {svc(r)}
                        {multi ? <span className="text-slate-500"> · {r.patientName}</span> : null}
                      </span>
                      <span className="shrink-0 text-slate-500">{r.a.date ? fmtDateMedium(r.a.date, locale) : ""}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="grid content-start gap-6">
            {loyaltyEnabled && (
              <div className="card overflow-hidden">
                <div className="bg-linear-to-r from-coral-50 to-brand-50 px-6 py-4">
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
                    <Gift className="h-5 w-5 text-coral-600" /> {t.club}
                  </h2>
                </div>
                <div className="grid gap-4 p-6">
                  {progress.map((p) => (
                    <div key={p.patientId}>
                      {multi && <p className="text-sm font-bold text-ink">{p.name}</p>}
                      <div className="mt-1.5 flex gap-1.5" aria-hidden="true">
                        {Array.from({ length: LOYALTY.everyNth }, (_, i) => (
                          <span key={i} className={`h-3 flex-1 rounded-full ${i < p.inCycle ? "bg-brand-500" : i === LOYALTY.everyNth - 1 ? "bg-coral-200" : "bg-slate-200"}`} />
                        ))}
                      </div>
                      <p className={`mt-2 text-sm font-semibold ${p.nextDiscounted ? "text-coral-700" : "text-slate-600"}`}>
                        {p.nextDiscounted ? t.clubNext : t.clubLeft(LOYALTY.everyNth - 1 - p.inCycle)}
                      </p>
                    </div>
                  ))}
                  <p className="text-xs text-slate-500">{t.clubRule}</p>
                  <Link href={`${bookHref}?usluga=kontrolni-pregled`} className="btn btn-brand">
                    {t.bookCheckup}
                  </Link>
                </div>
              </div>
            )}

            {multi && (
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-ink">{t.family}</h2>
                <ul className="mt-3 grid gap-1 text-[15px] text-ink">
                  {members.map((m) => (
                    <li key={m.id}>{m.name}</li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-slate-500">{t.familyHint}</p>
              </div>
            )}

            <div className="card p-6">
              <h2 className="text-lg font-semibold text-ink">{t.settings}</h2>
              <p className="mt-3 text-sm text-slate-600">{s.marketingOptIn ? t.marketingOn : t.marketingOff}</p>
              <form action={setMarketingAction} className="mt-2">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="on" value={s.marketingOptIn ? "0" : "1"} />
                <button type="submit" className="btn btn-sm btn-outline">
                  {s.marketingOptIn ? t.turnOff : t.turnOn}
                </button>
              </form>
              <div className="mt-5 border-t border-slate-100 pt-5">
                <PatientPasswordForm locale={locale} />
              </div>
              {!multi && <p className="mt-4 text-xs text-slate-500">{t.familyHint}</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
