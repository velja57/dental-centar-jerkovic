import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarPlus, Download, FileText, Info, Mail, MessageCircle, Phone, Plus } from "lucide-react";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { Odontogram, type ToothEntry } from "@/components/admin/Odontogram";
import { AccountPasswordForm, PatientForm, TreatmentForm } from "@/components/admin/forms";
import { db } from "@/db";
import { patientAccounts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { loyaltyEnabled, loyaltyProgress } from "@/lib/loyalty";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Empty, METHOD_LABEL, PageHeader, Panel, rsd, StatTile, StatusBadge } from "@/components/admin/ui";
import { addPaymentAction, anonymizePatientAction } from "@/lib/admin-actions";
import { audit } from "@/lib/audit";
import { createPlanAction } from "@/lib/plan-actions";
import { PLAN_STATUS, plansForPatient } from "@/lib/plans";
import { parseTeeth } from "@/lib/teeth";
import { allServices, patientDetail } from "@/lib/admin-data";
import { requireSession } from "@/lib/auth";
import { displayPhone, telHref, waNumber } from "@/lib/phone";
import { doctorTitle } from "@/lib/site";
import { fmtDateMedium, fmtStamp, minToTime, nowInClinic } from "@/lib/time";

export const metadata: Metadata = { title: "Karton pacijenta" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ postoji?: string }> };

export default async function PatientPage({ params, searchParams }: Props) {
  const [s, { id: rawId }, sp] = await Promise.all([requireSession(), params, searchParams]);
  const id = Number(rawId);
  if (!Number.isInteger(id)) notFound();
  const [data, svcs, plans] = await Promise.all([patientDetail(id), allServices(), plansForPatient(id)]);
  if (!data) notFound();
  await audit(s, "view", "patient", { entityId: id, patientId: id });
  const [account] = data.patient.accountId
    ? await db.select().from(patientAccounts).where(eq(patientAccounts.id, data.patient.accountId))
    : [];
  const club = account && loyaltyEnabled ? (await loyaltyProgress(account.id)).find((x) => x.patientId === id) : undefined;
  const { patient: p, appts, treatments, payments, balance } = data;
  const now = nowInClinic();
  const completed = appts.filter((a) => a.status === "completed").length;
  const noShows = appts.filter((a) => a.status === "no_show").length;
  // Zubni karton: urađeni radovi i planirane stavke po zubu (polje „Zub“)
  const teeth: Record<number, ToothEntry[]> = {};
  const addTooth = (n: number, e: ToothEntry) => (teeth[n] ??= []).push(e);
  for (const t of treatments) for (const n of parseTeeth(t.tooth)) addTooth(n, { kind: "done", text: t.description, date: fmtDateMedium(t.date, "sr") });
  for (const pl of plans)
    if (pl.plan.status !== "declined")
      for (const it of pl.items) if (it.treatmentId == null) for (const n of parseTeeth(it.tooth)) addTooth(n, { kind: "planned", text: it.description });
  const isChild = !!p.guardianName || (p.birthYear != null && now.date.slice(0, 4) !== "" && Number(now.date.slice(0, 4)) - p.birthYear < 12);

  return (
    <>
      <Link href="/admin/pacijenti" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Svi pacijenti
      </Link>
      {sp.postoji && (
        <p className="mb-4 flex items-center gap-2 rounded-2xl bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-900">
          <Info className="h-4 w-4 shrink-0" /> Pacijent sa ovim imenom i brojem telefona već postoji, pa je otvoren njegov karton (nije napravljen novi).
        </p>
      )}
      <PageHeader
        title={p.fullName}
        subtitle={
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            <a href={telHref(p.phone)} className="font-semibold text-brand-700">
              {displayPhone(p.phone)}
            </a>
            {p.email && <span>{p.email}</span>}
            {p.guardianName && <span>roditelj: {p.guardianName}</span>}
          </span>
        }
        actions={
          <>
            <Link href={`/admin/termini/novi?patient=${p.id}`} className="btn btn-brand">
              <CalendarPlus className="h-4 w-4" /> Novi termin
            </Link>
            <a href={`https://wa.me/${waNumber(p.phone)}`} target="_blank" rel="noopener" className="btn btn-outline">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
            <a href={telHref(p.phone)} className="btn btn-outline" aria-label="Pozovi">
              <Phone className="h-4 w-4" />
            </a>
            {p.email && (
              <a href={`mailto:${p.email}`} className="btn btn-outline" aria-label="E-mail">
                <Mail className="h-4 w-4" />
              </a>
            )}
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Ukupno zaduženo" value={rsd(balance.charged)} />
        <StatTile label="Ukupno plaćeno" value={rsd(balance.paid)} />
        <StatTile label={balance.debt >= 0 ? "Dug" : "Preplata"} value={rsd(Math.abs(balance.debt))} hint={balance.debt > 0 ? "Neizmireno" : "Sve je plaćeno"} />
        <StatTile label="Posete" value={String(completed)} hint={noShows ? `${noShows} propuštenih termina` : "Bez propuštenih termina"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <div className="grid content-start gap-6">
          <Panel title={`Termini (${appts.length})`} bodyClass="p-0">
            {appts.length === 0 ? (
              <div className="p-5">
                <Empty>Pacijent još nema termina.</Empty>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {appts.map((a) => (
                  <li key={a.id}>
                    <Link prefetch={false}
                  href={`/admin/termini/${a.id}`} className="flex items-center justify-between gap-3 px-5 py-3 text-sm hover:bg-slate-50">
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink">
                          {a.date ? `${fmtDateMedium(a.date, "sr")} ${a.startMin != null ? minToTime(a.startMin) : ""}` : "Zahtev bez termina"}
                        </span>
                        <span className="block truncate text-slate-500">
                          {a.serviceName}
                          {a.doctorName ? ` · ${doctorTitle(a.doctorName, "sr")}` : ""}
                        </span>
                      </span>
                      <StatusBadge status={a.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Radovi i uplate" bodyClass="p-0">
            <div className="grid divide-y divide-slate-100 md:grid-cols-2 md:divide-x md:divide-y-0">
              <div className="p-5">
                <h3 className="text-sm font-bold text-slate-500 uppercase">Radovi</h3>
                {treatments.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">Nema evidentiranih radova.</p>
                ) : (
                  <ul className="mt-3 grid gap-2 text-sm">
                    {treatments.map((t) => (
                      <li key={t.id} className="flex justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block truncate text-ink">
                            {t.description}
                            {t.tooth ? ` (zub ${t.tooth})` : ""}
                          </span>
                          <span className="text-xs text-slate-500">{fmtDateMedium(t.date, "sr")}</span>
                        </span>
                        <span className="font-semibold whitespace-nowrap tabular-nums">{rsd(t.total)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="p-5">
                <h3 className="text-sm font-bold text-slate-500 uppercase">Uplate</h3>
                {payments.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">Nema uplata.</p>
                ) : (
                  <ul className="mt-3 grid gap-2 text-sm">
                    {payments.map((y) => (
                      <li key={y.id} className="flex justify-between gap-3">
                        <span>
                          <span className="block text-ink">{METHOD_LABEL[y.method] ?? y.method}</span>
                          <span className="text-xs text-slate-500">
                            {fmtDateMedium(y.date, "sr")}
                            {y.note ? ` · ${y.note}` : ""}
                          </span>
                        </span>
                        <span className="font-semibold whitespace-nowrap tabular-nums">{rsd(y.amount)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </Panel>
        </div>

        <div className="grid content-start gap-6">
          <Panel title="Zubni karton">
            <Odontogram teeth={teeth} child={isChild} />
          </Panel>
          <Panel title={`Planovi terapije (${plans.length})`} bodyClass="p-0">
            {plans.length > 0 && (
              <ul className="divide-y divide-slate-100">
                {plans.map(({ plan, totals }) => {
                  const st = PLAN_STATUS[plan.status] ?? PLAN_STATUS.draft;
                  return (
                    <li key={plan.id}>
                      <Link href={`/admin/planovi/${plan.id}`} className="flex items-center justify-between gap-3 px-5 py-3 text-sm hover:bg-slate-50">
                        <span className="flex min-w-0 items-center gap-2">
                          <FileText className="h-4 w-4 shrink-0 text-brand-600" />
                          <span className="truncate font-semibold text-ink">{plan.title}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          <span className="font-semibold tabular-nums">{rsd(totals.total)}</span>
                          <span className={`badge ring-1 ring-inset ${st.cls}`}>{st.label}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            <form action={createPlanAction} className={`flex gap-2 p-5 ${plans.length ? "border-t border-slate-100" : ""}`}>
              <input type="hidden" name="patientId" value={p.id} />
              <input name="title" className="input py-2 text-sm" placeholder="Naziv, npr. „Protetska nadoknada gornje vilice“" />
              <SubmitButton className="btn btn-brand shrink-0 py-2 text-sm">
                <Plus className="h-4 w-4" /> Novi plan
              </SubmitButton>
            </form>
          </Panel>
          {account && (
            <Panel title="Nalog pacijenta (Klub Osmeh)">
              <p className="text-sm text-slate-600">
                Nalog od {fmtStamp(account.createdAt)} · prijava brojem {displayPhone(account.phone)} · obaveštenja o akcijama:{" "}
                <strong className="text-ink">{account.marketingOptIn ? "da" : "ne"}</strong>
              </p>
              {club && (
                <p className="mt-2 text-sm font-semibold text-coral-700">
                  {club.nextDiscounted ? "Sledeća kontrola ili čišćenje kamenca: 20% popusta" : `Kontrola/čišćenje od učlanjenja: ${club.visits} (svaka treća sa popustom)`}
                </p>
              )}
              {s.role === "admin" && (
                <div className="mt-4">
                  <p className="mb-2 text-xs text-slate-500">Pacijent je zaboravio lozinku? Postavite novu i saopštite mu je telefonom.</p>
                  <AccountPasswordForm accountId={account.id} patientId={p.id} />
                </div>
              )}
            </Panel>
          )}
          <Panel title="Podaci o pacijentu">
            <PatientForm patient={p} />
          </Panel>
          <Panel title="Dodaj rad (van termina)">
            <TreatmentForm patientId={p.id} services={svcs.filter((x) => x.active).map((x) => ({ id: x.id, name: x.nameSr, price: x.priceFrom }))} today={now.date} />
          </Panel>
          <Panel title="Evidentiraj uplatu">
            <form action={addPaymentAction} className="grid gap-3 sm:grid-cols-2">
              <input type="hidden" name="patientId" value={p.id} />
              <div>
                <label htmlFor="pay-amount" className="mb-1 block text-[13px] font-semibold text-slate-600">
                  Iznos (RSD)
                </label>
                <input id="pay-amount" name="amount" type="number" min={1} className="input" defaultValue={balance.debt > 0 ? balance.debt : ""} required />
              </div>
              <div>
                <label htmlFor="pay-method" className="mb-1 block text-[13px] font-semibold text-slate-600">
                  Način plaćanja
                </label>
                <select id="pay-method" name="method" className="input">
                  {Object.entries(METHOD_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pay-date" className="mb-1 block text-[13px] font-semibold text-slate-600">
                  Datum
                </label>
                <input id="pay-date" name="date" type="date" className="input" defaultValue={now.date} />
              </div>
              <div>
                <label htmlFor="pay-note" className="mb-1 block text-[13px] font-semibold text-slate-600">
                  Napomena
                </label>
                <input id="pay-note" name="note" className="input" />
              </div>
              <div className="sm:col-span-2">
                <SubmitButton>Evidentiraj uplatu</SubmitButton>
              </div>
            </form>
          </Panel>
          {s.role === "admin" && (
            <Panel title="Podaci na zahtev pacijenta">
              <p className="text-sm text-slate-600">
                Pacijent ima pravo da dobije svoje podatke i da zatraži brisanje. Zdravstveni i finansijski zapisi se po zakonu čuvaju, pa se uklanjaju samo
                ime i kontakt podaci.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <a href={`/admin/pacijenti/${p.id}/izvoz`} className="btn btn-outline btn-sm">
                  <Download className="h-4 w-4" /> Izvezi podatke (JSON)
                </a>
                {!p.anonymizedAt && (
                  <form action={anonymizePatientAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="confirm" value="1" />
                    <ConfirmSubmit className="btn btn-sm btn-ghost text-red-700 hover:bg-red-50" question="Ukloniti ime i kontakt podatke?" confirmLabel="Da, ukloni">
                      Ukloni kontakt podatke
                    </ConfirmSubmit>
                  </form>
                )}
              </div>
              {p.anonymizedAt && <p className="mt-2 text-sm font-semibold text-slate-500">Kontakt podaci su uklonjeni na zahtev pacijenta.</p>}
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
