"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { fmtSlotRelative, nowInClinic, type Loc } from "@/lib/time";
import { slotHref } from "./QuickSlots";

type Slot = { date: string; start: number; today: string } | null;

/**
 * „Prvi slobodan termin“ na početnoj. Stranica je keširana (posle mirovanja sajta Vercel prvo posluži
 * staru verziju), pa serverska vrednost može biti od juče: „Danas u 16:00“ bi tada bilo netačno.
 * Zato se odmah po učitavanju „Danas/Sutra“ računa prema današnjem datumu, termin koji je prošao
 * se sakriva, a sveža vrednost stiže sa /api/next-slot.
 */
function useNextSlot(initial: Slot, leadMinutes: number) {
  const [slot, setSlot] = useState<Slot>(initial);

  useEffect(() => {
    const now = nowInClinic();
    setSlot((s) => {
      if (!s) return s;
      const tooLate = s.date < now.date || (s.date === now.date && s.start < now.minutes + leadMinutes);
      return tooLate ? null : { ...s, today: now.date };
    });

    const ctrl = new AbortController();
    fetch("/api/next-slot", { signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Slot>) : Promise.reject(new Error(String(r.status)))))
      .then((fresh) => setSlot(fresh))
      .catch(() => {
        // bez mreže ostaje provereni (ili opšti) tekst, link ionako vodi na sve slobodne termine
      });
    return () => ctrl.abort();
  }, [leadMinutes]);

  return slot;
}

export function NextSlot({ initial, locale, fallback, leadMinutes }: { initial: Slot; locale: Loc; fallback: string; leadMinutes: number }) {
  const slot = useNextSlot(initial, leadMinutes);
  return <>{slot ? fmtSlotRelative(slot.date, slot.start, locale, slot.today) : fallback}</>;
}

/** Cela kartica je link: sa poznatim terminom vodi pravo na unos podataka, inače na izbor termina. */
export function NextSlotCard({
  initial,
  locale,
  fallback,
  leadMinutes,
  bookHref,
  service,
  className,
  icon,
  label,
  note,
  trailing,
  tone = "light",
}: {
  initial: Slot;
  locale: Loc;
  fallback: string;
  leadMinutes: number;
  bookHref: string;
  service: string;
  className: string;
  icon: ReactNode;
  label: string;
  note: string;
  trailing?: ReactNode;
  tone?: "light" | "dark";
}) {
  const slot = useNextSlot(initial, leadMinutes);
  return (
    <Link href={slot ? slotHref(bookHref, service, slot) : `${bookHref}?usluga=${service}`} data-track="booking_cta_click" className={className}>
      {icon}
      <span className="min-w-0">
        <span className={`block text-sm ${tone === "dark" ? "text-white/85" : "text-slate-500"}`}>{label}</span>
        <span className={`block truncate text-lg font-semibold ${tone === "dark" ? "text-white" : "text-ink"}`}>
          {slot ? fmtSlotRelative(slot.date, slot.start, locale, slot.today) : fallback}
        </span>
        <span className={`block text-sm ${tone === "dark" ? "text-white/85" : "text-brand-700"}`}>{note}</span>
      </span>
      {trailing}
    </Link>
  );
}
