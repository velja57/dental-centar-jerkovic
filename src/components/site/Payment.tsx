import Link from "next/link";
import { CalendarCheck, CalendarRange, CreditCard, Nfc, ReceiptText, ShieldCheck } from "lucide-react";
import type { Dict } from "@/lib/dictionaries";
import { LogoMark } from "./Logo";

// Ikonice istim redom kao t.payment.options: kartice, čekovi, faze, osiguranje
const ICONS = [CreditCard, ReceiptText, CalendarRange, ShieldCheck];

/** Ilustracija platne kartice (samo ukras; bez brendova kartica). */
function CardArt({ label, small }: { label: string; small?: boolean }) {
  return (
    <div aria-hidden="true" className={`relative mx-auto w-full max-w-[16rem] ${small ? "h-[8.75rem] origin-top scale-[0.82]" : "h-[10.5rem]"}`}>
      {/* zadnja kartica, za dubinu */}
      <div className="absolute inset-x-5 top-4 aspect-[1.586] rotate-[7deg] rounded-2xl bg-linear-to-br from-brand-300 to-brand-500 opacity-60 shadow-lg" />
      {/* prednja kartica */}
      <div className="absolute inset-x-0 top-0 flex aspect-[1.586] -rotate-3 flex-col justify-between rounded-2xl bg-linear-to-br from-coral-400 via-coral-500 to-coral-700 p-4 shadow-[0_24px_40px_-16px_rgb(0_0_0/0.65)] ring-1 ring-white/20">
        <span className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(120%_80%_at_0%_0%,rgb(255_255_255/0.28),transparent_55%)]" />
        <span className="relative flex items-start justify-between">
          <span className="grid h-7 w-10 grid-cols-3 gap-px overflow-hidden rounded-md bg-amber-300/90 p-1 ring-1 ring-amber-500/40">
            <span className="rounded-[2px] bg-amber-200" />
            <span className="rounded-[2px] bg-amber-200" />
            <span className="rounded-[2px] bg-amber-200" />
          </span>
          <Nfc className="h-6 w-6 text-white/85" />
        </span>
        <span className="relative font-mono text-[15px] tracking-[0.22em] text-white/90">•••• •••• •••• ••••</span>
        <span className="relative flex items-end justify-between">
          <span className="text-[10px] font-bold tracking-[0.16em] text-white/90 uppercase">{label}</span>
          <span className="rounded-lg bg-white p-0.5">
            <LogoMark className="h-6 w-6" />
          </span>
        </span>
      </div>
    </div>
  );
}

/**
 * Kartica „Plaćanje na rate“. Pun prikaz na početnoj; „compact“ za usku bočnu kolonu cenovnika
 * (koja prati skrolovanje), da cela kartica sa dugmetom stane u visinu ekrana laptopa.
 */
export function PaymentCard({ t, bookHref, compact = false, className = "" }: { t: Dict; bookHref: string; compact?: boolean; className?: string }) {
  const p = t.payment;
  return (
    <div className={`relative overflow-hidden rounded-[2rem] bg-brand-900 p-6 text-white shadow-lift sm:p-7 ${className}`}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-brand-500/35 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-16 h-60 w-60 rounded-full bg-coral-500/20 blur-3xl" />

      <CardArt label={p.cardLabel} small={compact} />

      <h3 className={`relative mt-5 leading-tight font-extrabold tracking-tight text-balance ${compact ? "text-xl" : "text-2xl"}`}>{p.title}</h3>
      <p className="relative mt-2 text-[15px] leading-relaxed text-brand-100/80">{p.text}</p>

      <ul className={`relative mt-5 grid gap-2 ${compact ? "grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-1"}`}>
        {p.options.map((o, i) => {
          const Icon = ICONS[i] ?? CreditCard;
          if (compact) {
            return (
              <li key={o.title} className="flex flex-col gap-2 rounded-2xl bg-white/[0.06] p-3 ring-1 ring-white/10">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coral-500/15 text-coral-300 ring-1 ring-coral-300/20">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-[13px] leading-tight font-bold text-white">{o.title}</span>
              </li>
            );
          }
          return (
            <li key={o.title} className="flex items-start gap-3 rounded-2xl bg-white/[0.06] p-3 ring-1 ring-white/10">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-coral-500/15 text-coral-300 ring-1 ring-coral-300/20">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-bold text-white">{o.title}</span>
                <span className="block text-sm leading-snug text-brand-100/75">{o.text}</span>
              </span>
            </li>
          );
        })}
      </ul>

      <Link href={`${bookHref}?usluga=prvi-pregled`} className="btn btn-primary relative mt-6 w-full">
        <CalendarCheck className="h-4 w-4" /> {p.cta}
      </Link>
      {!compact && <p className="relative mt-3 text-center text-[13px] leading-snug text-pretty text-brand-100/70">{p.note}</p>}
    </div>
  );
}

/** Kompaktna traka ispod cenovnika na stranicama usluga. */
export function PaymentStrip({ t, className = "" }: { t: Dict; className?: string }) {
  const p = t.payment;
  return (
    <div className={`relative overflow-hidden rounded-3xl border border-brand-100 bg-linear-to-br from-brand-50 via-white to-white p-5 sm:p-6 ${className}`}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-coral-100/60 blur-2xl" />
      <div className="relative flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-coral-500 to-coral-600 text-white shadow-[0_10px_20px_-10px_rgb(214_63_26/0.8)]">
          <CreditCard className="h-6 w-6" />
        </span>
        <span>
          <span className="block text-lg font-extrabold tracking-tight text-ink">{p.stripTitle}</span>
          <span className="block text-sm text-slate-600">{p.stripText}</span>
        </span>
      </div>
      <ul className="relative mt-5 grid gap-2 sm:grid-cols-2">
        {p.options.map((o, i) => {
          const Icon = ICONS[i] ?? CreditCard;
          return (
            <li key={o.title} className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-3 text-sm font-semibold text-ink shadow-[0_1px_2px_rgb(16_41_42/0.05)] ring-1 ring-slate-200/80">
              <Icon className="h-4 w-4 shrink-0 text-brand-600" /> {o.title}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
