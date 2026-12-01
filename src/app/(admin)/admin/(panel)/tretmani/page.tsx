import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, ExternalLink, FilePen, TriangleAlert } from "lucide-react";
import { PageHeader, Panel } from "@/components/admin/ui";
import { categorySlug, getCategory } from "@/content/services";
import { treatments } from "@/content/treatments";
import { treatmentApprovals } from "@/lib/approvals";
import { requireSession } from "@/lib/auth";
import { href } from "@/lib/i18n";
import { doctorTitle } from "@/lib/site";
import { fmtStamp } from "@/lib/time";

export const metadata: Metadata = { title: "Stranice tretmana" };

export default async function TreatmentsAdminPage() {
  await requireSession();
  const approvals = await treatmentApprovals();
  const approved = treatments.filter((t) => approvals.get(t.key)?.status === "approved").length;

  return (
    <>
      <PageHeader title="Stranice tretmana" subtitle={`Javno: ${approved} od ${treatments.length}`} />
      <p className="mb-6 max-w-3xl text-sm text-slate-600">
        Medicinski tekstovi postaju javni tek kada ih stomatolog pročita i odobri. Otvorite stranicu, proverite tekst (srpski i engleski) i kliknite
        „Odobravam objavu“. Ako se tekst kasnije izmeni, stranica se sama skloni sa sajta dok se ponovo ne odobri. Ispravke teksta javite izradi sajta.
      </p>
      <Panel bodyClass="p-0">
        <ul className="divide-y divide-slate-100">
          {treatments.map((t) => {
            const a = approvals.get(t.key) ?? { status: "draft" as const };
            const publicUrl = href("sr", "services", categorySlug(t.category, "sr"), t.slug.sr);
            return (
              <li key={t.key} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <span className="min-w-0">
                  <span className="block font-bold text-ink">{t.h1.sr}</span>
                  <span className="block text-sm text-slate-500">{getCategory(t.category)?.title.sr}</span>
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  {a.status === "approved" && (
                    <span className="badge bg-green-50 text-green-800 ring-1 ring-green-200 ring-inset">
                      <CircleCheck className="h-3.5 w-3.5" /> Odobrio {doctorTitle(a.doctorName, "sr")}, {fmtStamp(a.at)}
                    </span>
                  )}
                  {a.status === "changed" && (
                    <span className="badge bg-amber-50 text-amber-800 ring-1 ring-amber-200 ring-inset">
                      <TriangleAlert className="h-3.5 w-3.5" /> Tekst izmenjen posle odobrenja: ponovo pregledati
                    </span>
                  )}
                  {a.status === "draft" && (
                    <span className="badge bg-slate-100 text-slate-700 ring-1 ring-slate-200 ring-inset">
                      <FilePen className="h-3.5 w-3.5" /> Čeka odobrenje (nije javno)
                    </span>
                  )}
                  <Link href={`/admin/tretmani/${t.key}`} className="btn btn-sm btn-brand">
                    Pregledaj
                  </Link>
                  {a.status === "approved" && (
                    <a href={publicUrl} target="_blank" rel="noopener" className="btn btn-sm btn-outline">
                      <ExternalLink className="h-4 w-4" /> Na sajtu
                    </a>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </Panel>
    </>
  );
}
