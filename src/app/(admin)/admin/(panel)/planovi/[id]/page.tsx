import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleCheck, ExternalLink, Trash } from "lucide-react";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { CopyText } from "@/components/admin/CopyText";
import { KeepForm } from "@/components/admin/KeepForm";
import { PlanItemForm, SendOfferButton } from "@/components/admin/PlanForms";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { PageHeader, Panel, rsd } from "@/components/admin/ui";
import { clinic } from "@/content/clinic";
import { allServices } from "@/lib/admin-data";
import { audit } from "@/lib/audit";
import { requireSession } from "@/lib/auth";
import { href } from "@/lib/i18n";
import { waNumber } from "@/lib/phone";
import { deletePlanAction, deletePlanItemAction, planItemToTreatmentAction, setPlanStatusAction, updatePlanAction } from "@/lib/plan-actions";
import { PLAN_STATUS, planDetail } from "@/lib/plans";
import { absoluteUrl, doctorTitle } from "@/lib/site";
import { fmtDateLong, fmtStamp } from "@/lib/time";

export const metadata: Metadata = { title: "Plan terapije" };

type Props = { params: Promise<{ id: string }> };

export default async function PlanPage({ params }: Props) {
  const [s, { id: raw }] = await Promise.all([requireSession(), params]);
  const id = Number(raw);
  if (!Number.isInteger(id)) notFound();
  const [data, svcs] = await Promise.all([planDetail(id), allServices()]);
  if (!data) notFound();
  const { plan, patient, doctorName, items, totals } = data;
  await audit(s, "view", "plan", { entityId: plan.id, patientId: patient.id });
  const st = PLAN_STATUS[plan.status] ?? PLAN_STATUS.draft;
  const offerUrl = absoluteUrl(href("sr", "offer", plan.token));
  const first = patient.fullName.split(/\s+/)[0];
  const offerText = `Dobar dan, ${first}! Šaljemo vam plan terapije iz ordinacije ${clinic.name} („${plan.title}“, ukupno ${rsd(totals.total)}). Pogledajte detalje i potvrdite ovde: ${offerUrl}\n\nZa sva pitanja pozovite ${clinic.phoneDisplay}.`;
  const waHref = `https://wa.me/${waNumber(patient.phone)}?text=${encodeURIComponent(offerText)}`;
  const phases = [...new Set(items.map((i) => i.phase))].sort((a, b) => a - b);
  const nextPhase = phases.length ? phases[phases.length - 1] : 1;
  const hasDone = items.some((i) => i.treatmentId != null);

  return (
    <>
      <Link href={`/admin/pacijenti/${patient.id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> {patient.fullName}
      </Link>
      <PageHeader
        title={plan.title}
        subtitle={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className={`badge ring-1 ring-inset ${st.cls}`}>{st.label}</span>
            <span>Ukupno: {rsd(totals.total)}</span>
            {totals.done > 0 && <span>Urađeno: {rsd(totals.done)}</span>}
            {doctorName && <span>{doctorTitle(doctorName, "sr")}</span>}
            {plan.offeredAt && <span>Poslat {fmtStamp(plan.offeredAt)}</span>}
            {plan.decidedAt && (plan.status === "accepted" || plan.status === "declined") && <span>Odluka {fmtStamp(plan.decidedAt)}</span>}
          </span>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="grid content-start gap-6">
          <Panel title="Stavke plana" bodyClass="p-0">
            {items.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">Plan još nema stavki. Dodajte ih ispod (cena se popunjava iz cenovnika).</p>
            ) : (
              phases.map((ph) => {
                const list = items.filter((i) => i.phase === ph);
                return (
                  <div key={ph} className="border-b border-slate-100 last:border-0">
                    <p className="flex items-center justify-between bg-slate-50 px-5 py-2 text-xs font-bold tracking-wide text-slate-500 uppercase">
                      <span>Faza {ph}</span>
                      <span>{rsd(list.reduce((sum, i) => sum + i.total, 0))}</span>
                    </p>
                    <ul className="divide-y divide-slate-100">
                      {list.map((i) => (
                        <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                          <span className="min-w-0">
                            <span className="block font-semibold text-ink">
                              {i.description}
                              {i.tooth && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">zub {i.tooth}</span>}
                            </span>
                            <span className="block text-xs text-slate-500">
                              {i.quantity} × {rsd(i.unitPrice)}
                              {i.discountPct ? ` · popust ${i.discountPct}%` : ""}
                            </span>
                          </span>
                          <span className="flex items-center gap-2">
                            <strong className="whitespace-nowrap text-ink tabular-nums">{rsd(i.total)}</strong>
                            {i.treatmentId ? (
                              <span className="badge bg-green-50 text-green-800 ring-1 ring-green-200 ring-inset">
                                <CircleCheck className="h-3.5 w-3.5" /> Urađeno
                              </span>
                            ) : (
                              <>
                                <form action={planItemToTreatmentAction}>
                                  <input type="hidden" name="id" value={i.id} />
                                  <SubmitButton className="btn btn-sm bg-green-50 text-green-800 ring-1 ring-green-200 hover:bg-green-100">Urađeno → u radove</SubmitButton>
                                </form>
                                <form action={deletePlanItemAction}>
                                  <input type="hidden" name="id" value={i.id} />
                                  <ConfirmSubmit
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                    ariaLabel="Obriši stavku"
                                    question="Obrisati stavku?"
                                    confirmLabel="Da, obriši"
                                  >
                                    <Trash className="h-4 w-4" />
                                  </ConfirmSubmit>
                                </form>
                              </>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })
            )}
            <div className="border-t border-slate-100 p-5">
              <PlanItemForm planId={plan.id} services={svcs.filter((x) => x.active).map((x) => ({ id: x.id, name: x.nameSr, price: x.priceFrom }))} nextPhase={nextPhase} />
            </div>
          </Panel>
        </div>

        <div className="grid content-start gap-6">
          <Panel title="Ponuda pacijentu">
            {items.length === 0 ? (
              <p className="text-sm text-slate-500">Dodajte stavke da biste poslali ponudu.</p>
            ) : (
              <div className="grid gap-3">
                <p className="text-sm text-slate-600">
                  Pacijent dobija link sa planom po fazama i cenama, može da ga odštampa i prihvati jednim dodirom. Kada prihvati, ordinacija dobija obaveštenje.
                </p>
                <SendOfferButton planId={plan.id} href={waHref} sent={plan.status !== "draft"} />
                <div className="flex flex-wrap gap-2">
                  <CopyText text={offerUrl} label="Kopiraj link ponude" />
                  {plan.status !== "draft" && (
                    <a href={offerUrl} target="_blank" rel="noopener" className="btn btn-sm btn-outline">
                      <ExternalLink className="h-4 w-4" /> Otvori kao pacijent
                    </a>
                  )}
                </div>
                {plan.status === "draft" && <p className="text-xs text-slate-500">Link proradi kada se ponuda pošalje (status „Poslat pacijentu“).</p>}
              </div>
            )}
          </Panel>

          <Panel title="Status">
            <div className="flex flex-wrap gap-2">
              {[
                { status: "offered", label: "Poslat" },
                { status: "accepted", label: "Prihvaćen" },
                { status: "declined", label: "Odbijen" },
                { status: "done", label: "Završen" },
              ]
                .filter((b) => b.status !== plan.status)
                .map((b) => (
                  <form key={b.status} action={setPlanStatusAction}>
                    <input type="hidden" name="id" value={plan.id} />
                    <input type="hidden" name="status" value={b.status} />
                    <SubmitButton className="btn btn-sm btn-outline">{b.label}</SubmitButton>
                  </form>
                ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">Ako pacijent odgovori telefonom ili u ordinaciji, status menjate ovde.</p>
          </Panel>

          <Panel title="Detalji">
            <KeepForm action={updatePlanAction} className="grid gap-3">
              <input type="hidden" name="id" value={plan.id} />
              <label className="grid gap-1 text-sm font-semibold text-slate-600">
                Naziv plana
                <input name="title" defaultValue={plan.title} className="input" />
              </label>
              <label className="grid gap-1 text-sm font-semibold text-slate-600">
                Ponuda važi do
                <input name="validUntil" type="date" defaultValue={plan.validUntil ?? ""} className="input" />
              </label>
              <label className="grid gap-1 text-sm font-semibold text-slate-600">
                Napomena za pacijenta
                <textarea name="note" rows={3} defaultValue={plan.note ?? ""} className="input" placeholder="npr. Plan važi uz kontrolni snimak pre druge faze." />
              </label>
              <div>
                <SubmitButton className="btn btn-outline btn-sm" doneText="Sačuvano">
                  Sačuvaj
                </SubmitButton>
              </div>
            </KeepForm>
            {plan.validUntil && <p className="mt-3 text-xs text-slate-500">Važi do: {fmtDateLong(plan.validUntil, "sr")}</p>}
          </Panel>

          {!hasDone && (
            <form action={deletePlanAction} className="text-right">
              <input type="hidden" name="id" value={plan.id} />
              <ConfirmSubmit className="btn btn-sm btn-ghost text-red-700 hover:bg-red-50" question="Obrisati ceo plan?" confirmLabel="Da, obriši plan">
                <Trash className="h-4 w-4" /> Obriši plan
              </ConfirmSubmit>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
