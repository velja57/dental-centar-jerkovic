"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarClock } from "@/components/site/icons";
import { fmtSlotRelative, minToTime, nowInClinic, type Loc } from "@/lib/time";

type Slots = { slots: { date: string; start: number }[]; today: string } | null;

/** Link na zakazivanje sa već izabranim terminom: pacijent odmah unosi podatke (termin se proverava pri slanju). */
export function slotHref(bookHref: string, service: string, s: { date: string; start: number }) {
  return `${bookHref}?usluga=${service}&termin=${s.date}T${minToTime(s.start)}`;
}

/**
 * „Prvi slobodni termini“ kao dugmad (po jedan po danu). Stranica je keširana, pa se termini
 * osvežavaju u pregledaču; dok ne stignu, vidi se samo link na sve termine.
 */
export function QuickSlots({
  service,
  serviceName,
  bookHref,
  locale,
  labels,
}: {
  service: string;
  serviceName: string;
  bookHref: string;
  locale: Loc;
  labels: { title: string; all: string };
}) {
  const [data, setData] = useState<Slots>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`/api/next-slots?usluga=${encodeURIComponent(service)}&n=3`, { signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Slots>) : null))
      .then((d) => setData(d && d.slots.length ? { ...d, today: nowInClinic().date } : null))
      .catch(() => {});
    return () => ctrl.abort();
  }, [service]);

  return (
    <div className="rounded-3xl border border-brand-100 bg-white p-5 shadow-soft">
      <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-500 uppercase">
        <CalendarClock className="h-4 w-4 text-brand-600" /> {labels.title}
      </p>
      <p className="mt-1 font-bold text-ink">{serviceName}</p>
      <div className="mt-3 flex flex-wrap gap-2" aria-live="polite">
        {data?.slots.map((s) => (
          <Link
            key={`${s.date}-${s.start}`}
            href={slotHref(bookHref, service, s)}
            data-track="booking_cta_click"
            className="rounded-full border border-brand-200 bg-brand-50 px-3.5 py-2 text-sm font-bold text-brand-800 transition hover:border-brand-400 hover:bg-brand-100"
          >
            {fmtSlotRelative(s.date, s.start, locale, data.today)}
          </Link>
        ))}
        <Link href={`${bookHref}?usluga=${service}`} className="rounded-full px-3 py-2 text-sm font-bold text-brand-700 hover:text-brand-800">
          {labels.all} →
        </Link>
      </div>
    </div>
  );
}
