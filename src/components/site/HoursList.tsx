"use client";

import { useEffect, useState } from "react";
import { clinic } from "@/content/clinic";
import { holidayOn } from "@/lib/holidays";
import { addDays, nowInClinic, timeToMin, weekdayName, weekdayOf, type Loc } from "@/lib/time";

const ORDER = [1, 2, 3, 4, 5, 6, 0];
// „otvaramo u sredu“ (akuzativ)
const SR_DAYS_ACC = ["nedelju", "ponedeljak", "utorak", "sredu", "četvrtak", "petak", "subotu"];

type Now = { date: string; minutes: number };

/** Radno vreme za datum; praznici su neradni kao i za online zakazivanje. */
function hoursOn(date: string) {
  if (clinic.booking.closedOnHolidays && holidayOn(date)) return undefined;
  const wd = weekdayOf(date);
  return clinic.hours.find((h) => h.weekday === wd);
}

/** „Sada otvoreno, do 19:00“ / „Sada zatvoreno, otvaramo sutra u 11:00“. */
function openStatus(now: Now, locale: Loc): { open: boolean; text: string } | null {
  const sr = locale === "sr";
  const today = hoursOn(now.date);
  if (today && now.minutes >= timeToMin(today.open) && now.minutes < timeToMin(today.close)) {
    return { open: true, text: sr ? `Sada otvoreno, do ${today.close}` : `Open now, until ${today.close}` };
  }
  for (let i = 0; i <= 14; i++) {
    const date = addDays(now.date, i);
    const h = hoursOn(date);
    if (!h || (i === 0 && now.minutes >= timeToMin(h.open))) continue;
    const wd = weekdayOf(date);
    // posle 6 dana sam naziv dana više nije jasan (npr. oko praznika), pa ide i datum
    const day = date.slice(8).replace(/^0/, "");
    const month = date.slice(5, 7).replace(/^0/, "");
    const when = sr
      ? i === 0 ? "danas" : i === 1 ? "sutra" : `u ${SR_DAYS_ACC[wd]}${i > 6 ? `, ${day}.${month}.` : ""}`
      : i === 0 ? "today" : i === 1 ? "tomorrow" : `on ${weekdayName(wd, "en")}${i > 6 ? ` ${day}/${month}` : ""}`;
    return { open: false, text: sr ? `Sada zatvoreno, otvaramo ${when} u ${h.open}` : `Closed now, opens ${when} at ${h.open}` };
  }
  return null;
}

/**
 * Radno vreme po danima, sa istaknutim današnjim danom. „status“ dodaje red „Sada otvoreno…“.
 * Današnji dan se računa u pregledaču (stranice su keširane), po beogradskom vremenu.
 */
export function HoursList({ locale, closedLabel, dark = false, status = false }: { locale: Loc; closedLabel: string; dark?: boolean; status?: boolean }) {
  const [now, setNow] = useState<Now | null>(null);
  useEffect(() => {
    setNow(nowInClinic());
    const id = setInterval(() => setNow(nowInClinic()), 60_000);
    return () => clearInterval(id);
  }, []);
  const today = now ? weekdayOf(now.date) : null;
  const state = status && now ? openStatus(now, locale) : null;

  return (
    <>
      {status && (
        <p className="mb-2.5 flex min-h-6 items-center gap-2 text-[15px] font-semibold text-ink">
          {state && (
            <>
              <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${state.open ? "bg-brand-500" : "bg-slate-400"}`} />
              {state.text}
            </>
          )}
        </p>
      )}
      <dl className="-mx-2.5 grid gap-px text-[15px]">
        {ORDER.map((wd) => {
          const isToday = wd === today;
          // današnji red poštuje praznik (npr. 1. januar u petak: „Ne radimo“, a ne redovno vreme)
          const h = isToday && now ? hoursOn(now.date) : clinic.hours.find((x) => x.weekday === wd);
          const label = dark ? (isToday ? "text-white" : "text-brand-100/80") : isToday ? "text-ink" : "text-slate-600";
          const value = h ? (dark ? "text-white" : "text-ink") : dark ? "text-brand-100/70" : "text-slate-600";
          return (
            <div
              key={wd}
              aria-current={isToday ? "date" : undefined}
              className={`flex items-center justify-between gap-4 rounded-lg px-2.5 py-0.5 ${isToday ? (dark ? "bg-white/10" : "bg-brand-50") : ""}`}
            >
              <dt className={`capitalize ${label}`}>{weekdayName(wd, locale)}</dt>
              <dd className={`font-semibold whitespace-nowrap tabular-nums ${value}`}>{h ? `${h.open} – ${h.close}` : closedLabel}</dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}
