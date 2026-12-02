import Link from "next/link";
import { ArrowRight, Award, CalendarCheck, HeartHandshake, MessagesSquare, Smile, Sparkles, Star } from "lucide-react";
import { images } from "@/content/images";
import type { Dict } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";
import { Photo } from "./Photo";

const ICONS = [Smile, MessagesSquare, HeartHandshake, Award];

/**
 * „Za najmlađe“: zašto deca kod nas dolaze bez straha. Koristi se na početnoj i na stranici dečje stomatologije.
 * Na početnoj „more“ dodaje link ka stranici dečje stomatologije (ta stranica je glavna za pretragu „dečji stomatolog“).
 */
export function KidsSection({
  t,
  locale,
  bookHref,
  free,
  more,
  className = "",
}: {
  t: Dict;
  locale: Locale;
  bookHref: string;
  free: boolean;
  more?: { href: string; label: string };
  className?: string;
}) {
  const k = t.kids;
  return (
    <section className={`relative overflow-hidden bg-coral-50/70 py-20 md:py-28 ${className}`}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-coral-100/70 blur-3xl" />
      <div className="container-page relative grid items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
          <div className="arch relative aspect-[4/5] overflow-hidden bg-coral-100 shadow-soft">
            <Photo src={images.kidsBrushing.src} alt={images.kidsBrushing.alt[locale]} fill sizes="(min-width: 1024px) 36vw, 92vw" className="object-cover" />
          </div>
          {/* Diploma hrabrosti: mala kartica preko fotografije */}
          <div className="absolute -right-2 -bottom-8 w-52 -rotate-3 rounded-3xl border-2 border-dashed border-coral-200 bg-white p-5 text-center shadow-lift sm:-right-8">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-coral-100 text-coral-600">
              <Award className="h-6 w-6" />
            </span>
            <p className="mt-3 text-lg leading-tight font-extrabold tracking-tight text-ink">{k.diploma.title}</p>
            <p className="mt-1 text-sm text-slate-500">{k.diploma.text}</p>
            <span className="mt-2 flex justify-center gap-0.5" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </span>
          </div>
        </div>

        <div>
          <p className="eyebrow">{k.eyebrow}</p>
          <h2 className="h2 mt-4">{k.title}</h2>
          <p className="lead mt-4">{k.subtitle}</p>
          <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {k.items.map((item, i) => {
              const Icon = ICONS[i] ?? Smile;
              return (
                <li key={item.title} className="flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-coral-600 shadow-soft">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-lg font-bold text-ink">{item.title}</span>
                    <span className="mt-1 block text-[15px] leading-relaxed text-slate-600">{item.text}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Link href={`${bookHref}?usluga=prvi-pregled-deteta`} className="btn btn-primary btn-lg">
              <CalendarCheck className="h-5 w-5" /> {k.cta}
            </Link>
            {free && (
              <span className="inline-flex items-center gap-2 text-sm font-bold text-coral-700">
                <Sparkles className="h-4 w-4" /> {k.free}
              </span>
            )}
          </div>
          {more && (
            <Link href={more.href} className="mt-6 inline-flex items-center gap-1.5 font-bold text-brand-700 hover:text-brand-800">
              {more.label} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
