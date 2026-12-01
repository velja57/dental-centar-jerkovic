import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleCheck, ShieldCheck, TriangleAlert } from "lucide-react";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { TreatmentArticle } from "@/components/site/TreatmentArticle";
import { treatmentByKey } from "@/content/treatments";
import { treatmentApprovals } from "@/lib/approvals";
import { requireSession } from "@/lib/auth";
import { approveTreatmentAction, revokeTreatmentAction } from "@/lib/content-actions";
import { getActiveDoctors, getActiveServices } from "@/lib/public-data";
import { doctorTitle } from "@/lib/site";
import { fmtStamp } from "@/lib/time";

export const metadata: Metadata = { title: "Pregled tretmana" };

type Props = { params: Promise<{ key: string }>; searchParams: Promise<{ jezik?: string }> };

/** Pregled stranice tretmana tačno kako će izgledati na sajtu, sa dugmetom za odobrenje objave. */
export default async function TreatmentPreviewPage({ params, searchParams }: Props) {
  const [s, { key }, sp] = await Promise.all([requireSession(), params, searchParams]);
  const t = treatmentByKey(key);
  if (!t) notFound();
  const locale = sp.jezik === "en" ? "en" : "sr";
  const [approvals, services, doctors] = await Promise.all([treatmentApprovals(), getActiveServices(), getActiveDoctors()]);
  const a = approvals.get(t.key) ?? { status: "draft" as const };

  return (
    <>
      <Link href="/admin/tretmani" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Sve stranice tretmana
      </Link>
      <div className="sticky top-0 z-20 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-soft backdrop-blur">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {a.status === "approved" ? (
            <span className="flex items-center gap-1.5 font-semibold text-green-800">
              <CircleCheck className="h-4 w-4" /> Javno · odobrio {doctorTitle(a.doctorName, "sr")}, {fmtStamp(a.at)}
            </span>
          ) : a.status === "changed" ? (
            <span className="flex items-center gap-1.5 font-semibold text-amber-800">
              <TriangleAlert className="h-4 w-4" /> Tekst je izmenjen posle odobrenja i nije javan
            </span>
          ) : (
            <span className="flex items-center gap-1.5 font-semibold text-slate-700">
              <ShieldCheck className="h-4 w-4" /> Nacrt: čeka odobrenje stomatologa (nije javno)
            </span>
          )}
          <span className="flex rounded-full border border-slate-200 p-0.5 text-xs font-bold">
            <Link href={`/admin/tretmani/${t.key}`} className={`rounded-full px-2.5 py-1 ${locale === "sr" ? "bg-brand-600 text-white" : "text-slate-500"}`}>
              Srpski
            </Link>
            <Link href={`/admin/tretmani/${t.key}?jezik=en`} className={`rounded-full px-2.5 py-1 ${locale === "en" ? "bg-brand-600 text-white" : "text-slate-500"}`}>
              English
            </Link>
          </span>
        </div>
        <div className="flex items-center gap-2">
          {a.status !== "approved" && (
            <form action={approveTreatmentAction}>
              <input type="hidden" name="key" value={t.key} />
              <SubmitButton className="btn btn-brand">
                <CircleCheck className="h-4 w-4" /> Odobravam objavu ({doctorTitle(s.name, "sr")})
              </SubmitButton>
            </form>
          )}
          {a.status === "approved" && (
            <form action={revokeTreatmentAction}>
              <input type="hidden" name="key" value={t.key} />
              <ConfirmSubmit className="btn btn-sm btn-ghost text-red-700 hover:bg-red-50" question="Skloniti stranicu sa sajta?" confirmLabel="Da, skloni">
                Povuci odobrenje
              </ConfirmSubmit>
            </form>
          )}
        </div>
      </div>
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <TreatmentArticle
          t={t}
          locale={locale}
          services={services}
          doctors={doctors}
          reviewed={a.status === "approved" ? { doctorName: a.doctorName, at: a.at } : { doctorName: s.name, at: new Date().toISOString() }}
        />
      </div>
    </>
  );
}
