import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Info, Sparkles } from "@/components/site/icons";
import { whiteningCase, whiteningIllustration } from "@/content/results";
import type { Service } from "@/db/schema";
import type { Dict } from "@/lib/dictionaries";
import { priceParts } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { BeforeAfter } from "./BeforeAfter";
import { ShadePicker } from "./ShadePicker";

// Na širokom ekranu tekst počinje tačno gde i sadržaj ostalih sekcija (levi rub .container-page). Sekcija je @container,
// pa je 100cqw širina panela, a ekran (bez trake za skrol) je 100cqw + 3rem. Od 1280 px rub sadržaja je na većem od
// 7 % ekrana i (ekran − 85rem) / 2 (globals.css); od ivice panela (1.5rem od ekrana) to je:
// 0.07 × (100cqw + 3rem) − 1.5rem = 7cqw − 1.29rem,  odnosno  (100cqw + 3rem − 85rem) / 2 − 1.5rem = 50cqw − 42.5rem
const COL = "lg:pr-10 lg:pl-12 xl:pl-[max(7cqw_-_1.29rem,50cqw_-_42.5rem)]";

/**
 * Izbeljivanje zuba na početnoj: tamnoplavi panel, levo tekst sa izborom nijanse i dva načina izbeljivanja,
 * desno poređenje pre/posle preko cele visine. Telefon: naslov, pa fotografija, pa nijanse i dugmad.
 * Dok ne stignu prave fotografije (content/results.ts), prikazuje se ilustracija sa jasnom oznakom.
 * Cene oba načina su iz cenovnika (admin), a dugme vodi na zakazivanje sa izabranim prvim pregledom.
 */
export function WhiteningSection({
  t,
  locale,
  bookHref,
  servicesHref,
  moreHref,
  services,
  free,
}: {
  t: Dict;
  locale: Locale;
  bookHref: string;
  servicesHref: string;
  moreHref: string;
  services: Service[];
  free: boolean;
}) {
  const w = t.whitening;
  const photos = whiteningCase ?? whiteningIllustration;
  const note = whiteningCase?.note?.[locale];
  const words = { free: t.common.free, onRequest: t.common.onRequest, from: t.common.from };
  const options = Object.entries(w.options).map(([slug, o]) => {
    const s = services.find((x) => x.slug === slug);
    return { slug, ...o, price: s ? priceParts(s, locale, words) : null };
  });

  return (
    <section id="izbeljivanje" aria-labelledby="izbeljivanje-naslov" data-reveal="" className="@container bg-linear-to-b from-white from-50% to-sand-50 to-50% px-3 sm:px-4 lg:px-6">
      <div className="grid overflow-hidden rounded-[2rem] bg-brand-950 text-white sm:rounded-[2.75rem] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* Na računaru cela sekcija staje u ekran ispod menija (oko 640 px), pa su razmaci zbijeniji nego u drugim sekcijama */}
        <div className={`wh-fade px-6 pt-12 sm:px-12 sm:pt-16 lg:col-start-1 lg:row-start-1 lg:self-end lg:pt-9 ${COL}`}>
          <p className="flex items-center gap-2 text-[15px] font-medium text-brand-300">
            <Sparkles className="h-5 w-5" /> {w.label}
          </p>
          <h2 id="izbeljivanje-naslov" className="h2 mt-3 text-white lg:text-[2.75rem] lg:leading-[1.06]">
            {w.titleA} <span className="block text-brand-300">{w.titleB}</span>
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/75">{w.lead}</p>
        </div>

        <div className="wh-photo relative mt-9 aspect-square sm:aspect-[3/2] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:aspect-auto lg:min-h-[32rem]">
          <BeforeAfter
            before={{ src: photos.before.src, alt: photos.before.alt[locale] }}
            after={{ src: photos.after.src, alt: photos.after.alt[locale] }}
            labels={{ before: w.before, after: w.after, drag: w.drag, value: w.dragValue, hint: w.hint }}
            sizes="(min-width: 1024px) 50vw, 100vw"
            imgClassName="object-cover object-[40%_50%]"
            className="absolute inset-0"
            badge={
              <span className="inline-flex max-w-full items-start gap-1.5 rounded-2xl bg-brand-950/80 px-3 py-1.5 text-xs leading-snug font-medium text-white ring-1 ring-white/15">
                <Info className="h-4 w-4 shrink-0" />
                <span>
                  {note && <span className="block font-semibold">{note}</span>}
                  {whiteningCase ? w.patient : w.illustration}
                </span>
              </span>
            }
          />
        </div>

        <div className={`wh-fade px-6 pt-9 pb-10 sm:px-12 sm:pt-10 sm:pb-14 lg:col-start-1 lg:row-start-2 lg:self-start lg:pt-5 lg:pb-8 ${COL}`} style={{ "--d": "120ms" } as CSSProperties}>
          <ShadePicker legend={w.shades.legend} items={w.shades.items} note={w.shades.note} />

          <div className="mt-5 border-t border-white/10 pt-4 lg:mt-4 lg:pt-3.5">
            <h3 className="sr-only">{w.optionsTitle}</h3>
            {/* Subgrid: natpisi i vrednosti su u istim redovima u obe kolone, i kada se natpis prelomi; cena je uz vrednost */}
            <dl className="grid grid-cols-2 gap-x-4 sm:gap-x-6">
              {options.map((o) => (
                <div key={o.slug} className="row-span-2 grid grid-rows-subgrid content-start">
                  <dt className="self-end text-sm leading-snug text-white/60">{o.label}</dt>
                  <dd className="mt-1 flex flex-wrap items-baseline gap-x-2.5">
                    <span className="text-xl leading-tight font-semibold tracking-tight text-white sm:text-2xl">{o.value}</span>
                    {o.price && (
                      <span className="text-sm text-white/55 tabular-nums">
                        {o.price.main}
                        {o.price.eur && <span className="text-white/45"> · {o.price.eur}</span>}
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href={`${bookHref}?usluga=prvi-pregled`} data-track="booking_cta_click" className="btn btn-primary btn-lg lg:py-3">
              <CalendarCheck className="h-5 w-5" /> {w.cta}
            </Link>
            <Link href={servicesHref} className="group btn btn-lg border border-white/25 text-white hover:border-white/60 hover:bg-white/10 lg:py-3">
              {w.all} <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
            </Link>
          </div>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm text-white/60 lg:mt-1">
            {free && (
              <>
                <span>{w.free}</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
              </>
            )}
            <Link href={moreHref} className="group inline-flex min-h-11 items-center gap-1.5 font-medium text-brand-300 lg:min-h-8 transition hover:text-white">
              {w.more} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
