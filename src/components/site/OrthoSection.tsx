import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";
import type { Service } from "@/db/schema";
import type { Dict } from "@/lib/dictionaries";
import { priceParts } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { DoctorLink, type DoctorRef } from "./ui";

/**
 * Ortodoncija na početnoj, odmah posle dela za decu: kada dete treba da vidi ortodont, koji aparati postoje i koliko
 * koštaju, i besplatna konsultacija. Nazivi i cene su iz cenovnika, pa izmena u admin panelu važi i ovde.
 */
export function OrthoSection({
  t,
  locale,
  bookHref,
  moreHref,
  services,
  free,
  doctor,
}: {
  t: Dict;
  locale: Locale;
  bookHref: string;
  moreHref: string;
  services: Service[];
  free: boolean;
  doctor?: DoctorRef;
}) {
  const o = t.ortho;
  const words = { free: t.common.free, onRequest: t.common.onRequest, from: t.common.from };
  const rows = Object.keys(o.notes).flatMap((slug) => services.find((s) => s.slug === slug) ?? []);
  return (
    <section className="py-20 md:py-28">
      <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
        <div>
          <h2 className="h2">{o.title}</h2>
          <p className="lead mt-4">{o.subtitle}</p>
          {doctor && <DoctorLink lead={o.doctorLead} doctor={doctor} className="mt-7" />}
          <div className="mt-7 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Link href={`${bookHref}?usluga=ortodontska-konsultacija`} className="btn btn-primary btn-lg">
              <CalendarCheck className="h-5 w-5" /> {o.cta}
            </Link>
            {free && <span className="text-sm font-bold text-brand-700">{o.free}</span>}
          </div>
        </div>
        <div>
          <ul className="divide-y divide-slate-200 border-y border-slate-200">
            {rows.map((s) => {
              const p = priceParts(s, locale, words);
              return (
                <li key={s.id} className="flex items-baseline justify-between gap-5 py-4 sm:py-5">
                  <span>
                    <span className="block font-bold text-ink sm:text-lg">{locale === "sr" ? s.nameSr : s.nameEn}</span>
                    <span className="mt-0.5 block text-[15px] text-slate-600">{o.notes[s.slug]}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block font-bold whitespace-nowrap text-ink tabular-nums sm:text-lg">{p.main}</span>
                    {(p.unit || p.eur) && <span className="block text-sm text-slate-500">{[p.unit, p.eur].filter(Boolean).join(", ")}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 flex flex-wrap items-center gap-x-5 text-[15px] text-slate-600">
            {o.payNote}
            <Link href={moreHref} className="inline-flex min-h-11 items-center gap-1.5 font-bold text-brand-700 hover:text-brand-800">
              {o.more} <ArrowRight className="h-4 w-4" />
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
