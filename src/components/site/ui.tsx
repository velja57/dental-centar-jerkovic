import { ChevronDown, Star } from "@/components/site/icons";
import Link from "next/link";
import type { ReactNode } from "react";
import { initials } from "@/lib/format";
import { Photo } from "./Photo";

export function SectionHeading({
  title,
  subtitle,
  align = "center",
  id,
}: {
  title: string;
  subtitle?: string;
  /** center-lg: levo na telefonu i tabletu (kao sekcije sa dve kolone), centrirano od 1024 px */
  align?: "center" | "center-lg" | "left";
  id?: string;
}) {
  const box = { center: "mx-auto max-w-2xl text-center", "center-lg": "max-w-2xl lg:mx-auto lg:text-center", left: "max-w-2xl" }[align];
  return (
    <div className={box}>
      <h2 id={id} className="h2">
        {title}
      </h2>
      {subtitle && <p className="lead mt-4">{subtitle}</p>}
    </div>
  );
}

export function Stars({ rating = 5, className = "h-4 w-4" }: { rating?: number; className?: string }) {
  return (
    <span className="flex items-center gap-0.5 text-amber-400" aria-label={`${rating} / 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={className} fill={i < Math.round(rating) ? "currentColor" : "none"} strokeWidth={1.5} />
      ))}
    </span>
  );
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white">
      {items.map((item) => (
        <details key={item.q} className="group px-5 py-1 sm:px-6">
          <summary className="flex items-center justify-between gap-4 py-4 text-left text-[17px] font-semibold text-ink">
            {item.q}
            <ChevronDown className="h-5 w-5 shrink-0 text-brand-600 transition group-open:rotate-180" />
          </summary>
          <p className="pb-5 text-[15px] leading-relaxed text-slate-600">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function DoctorAvatar({ name, size = "lg", photo }: { name: string; size?: "sm" | "md" | "lg"; photo?: string }) {
  const sizes = { sm: "h-9 w-9 text-sm", md: "h-14 w-14 text-lg", lg: "h-24 w-24 text-3xl" };
  if (photo) {
    return (
      <span className={`relative inline-flex shrink-0 overflow-hidden rounded-full bg-sand-100 ${sizes[size]}`} aria-hidden="true">
        <Photo src={photo} alt="" fill sizes="96px" className="object-cover object-top" />
      </span>
    );
  }
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-linear-140 from-brand-600 to-brand-800 font-semibold text-white ${sizes[size]}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export type DoctorRef = { name: string; title: string; role: string; photo?: string; href: string };

/** „Vaše dete pregleda dr …, dečji stomatolog“: mala slika i ime, vodi na stranicu Tim. */
export function DoctorLink({ lead, doctor, className = "" }: { lead: string; doctor: DoctorRef; className?: string }) {
  return (
    <Link href={doctor.href} className={`group inline-flex items-center gap-3.5 ${className}`}>
      <DoctorAvatar name={doctor.name} photo={doctor.photo} size="md" />
      <span>
        <span className="block text-sm text-slate-600">{lead}</span>
        <span className="block font-semibold text-ink group-hover:text-brand-700">
          {doctor.title}, <span className="whitespace-nowrap">{doctor.role}</span>
        </span>
      </span>
    </Link>
  );
}

/**
 * Uspravan portret doktora (luk). Sa fotografijom: prava fotografija. Bez nje: svetloplava površina sa
 * inicijalima. U lokalnom pregledu (dev) dodatno piše gde ide fotografija, da se vidi raspored pre slikanja.
 * Mali portret (uži od 12rem, samo tim na početnoj na telefonu): manji inicijali, bez te napomene.
 */
export function DoctorPortrait({ name, photo, alt, sizes, note }: { name: string; photo?: string; alt?: string; sizes: string; note?: string }) {
  return (
    <div className="arch @container relative aspect-[4/5] overflow-hidden bg-sand-100 shadow-soft">
      {photo ? (
        <Photo src={photo} alt={alt ?? name} fill sizes={sizes} className="object-cover object-top transition duration-700 group-hover:scale-[1.03]" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-linear-160 from-brand-100 via-brand-50 via-55% to-white">
          <span
            className="flex h-28 w-28 items-center justify-center rounded-full bg-linear-140 from-brand-600 to-brand-800 text-4xl font-semibold text-white shadow-lift @max-[12rem]:h-16 @max-[12rem]:w-16 @max-[12rem]:text-2xl"
            aria-hidden="true"
          >
            {initials(name)}
          </span>
          {note && (
            <span className="absolute inset-x-6 bottom-6 rounded-full border border-dashed border-slate-300 bg-white/80 px-3 py-1.5 text-center text-xs font-semibold text-slate-500 @max-[12rem]:hidden">
              {note}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function Check({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M5 10.5l3.2 3L15 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="text-[15px] leading-relaxed text-slate-700">{children}</span>
    </li>
  );
}

export type Crumbs = { label: string; items: { label: string; href?: string }[] };

/** Putanja do strane (Početna / Kontakt); poslednja stavka je trenutna strana, bez linka */
export function Breadcrumbs({ label, items }: Crumbs) {
  return (
    <nav aria-label={label} className="text-sm font-medium text-slate-600">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.href ? (
              <Link href={it.href} className="transition-colors hover:text-brand-700">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({ crumbs, title, subtitle, children }: { crumbs?: Crumbs; title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <section className="bg-linear-to-b from-brand-50 to-white">
      <div className="container-page py-12 md:py-18">
        {crumbs && <Breadcrumbs {...crumbs} />}
        <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-[-0.025em] text-balance text-ink sm:text-5xl">{title}</h1>
        {subtitle && <p className="lead mt-5 max-w-2xl">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
