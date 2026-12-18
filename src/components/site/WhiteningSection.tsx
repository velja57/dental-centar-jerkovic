import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Info } from "@/components/site/icons";
import { whiteningCase, whiteningIllustration } from "@/content/results";
import type { Service } from "@/db/schema";
import type { Dict } from "@/lib/dictionaries";
import { priceParts } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { BeforeAfter } from "./BeforeAfter";

// Na širokom ekranu tekst počinje tačno gde i sadržaj ostalih sekcija (levi rub .container-page). Sekcija je @container,
// pa je 100cqw širina panela, a ekran (bez trake za skrol) je 100cqw + 3rem. Od 1280 px rub sadržaja je na većem od
// 7 % ekrana i (ekran − 85rem) / 2 (globals.css); od ivice panela (1.5rem od ekrana) to je:
// 0.07 × (100cqw + 3rem) − 1.5rem = 7cqw − 1.29rem,  odnosno  (100cqw + 3rem − 85rem) / 2 − 1.5rem = 50cqw − 42.5rem
const COL = "lg:pr-10 lg:pl-12 xl:pl-[max(7cqw_-_1.29rem,50cqw_-_42.5rem)]";

/**
 * Izbeljivanje zuba na početnoj: tamnoplavi panel, levo naslov, dva načina izbeljivanja i dugme,
 * desno poređenje pre/posle preko cele visine. Telefon: naslov, pa fotografija, pa načini i dugme.
 * Dok ne stignu prave fotografije (content/results.ts), prikazuje se ilustracija sa jasnom oznakom.
 * Cene oba načina su iz cenovnika (admin), a dugme vodi na zakazivanje sa izabranim prvim pregledom.
 */
export function WhiteningSection({
  t,
  locale,
  bookHref,
  moreHref,
  services,
}: {
  t: Dict;
  locale: Locale;
  bookHref: string;
  moreHref: string;
  services: Service[];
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
    <section id="izbeljivanje" aria-labelledby="izbeljivanje-naslov" data-reveal="" className="@container px-4 py-8 sm:px-6 md:py-0">
      <div className="grid overflow-hidden rounded-[2rem] bg-brand-950 text-white sm:rounded-[2.75rem] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* Na računaru cela sekcija staje u ekran ispod menija (oko 640 px), pa su razmaci zbijeniji nego u drugim sekcijama */}
        <div className={`wh-fade px-6 pt-12 sm:px-12 sm:pt-16 lg:col-start-1 lg:row-start-1 lg:self-end lg:pt-9 ${COL}`}>
          <h2 id="izbeljivanje-naslov" className="h2 text-white">
            {w.titleA} <span className="block text-brand-300">{w.titleB}</span>
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/75">{w.lead}</p>
        </div>

        <div className="wh-photo relative mt-9 aspect-square sm:aspect-[3/2] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:aspect-auto lg:min-h-[28rem]">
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

        <div className={`wh-fade px-6 pt-8 pb-10 sm:px-12 sm:pb-14 lg:col-start-1 lg:row-start-2 lg:self-start lg:pt-6 lg:pb-9 ${COL}`} style={{ "--d": "120ms" } as CSSProperties}>
          <h3 className="sr-only">{w.optionsTitle}</h3>
          {/* Subgrid: natpisi i vrednosti su u istim redovima u obe kolone, i kada se natpis prelomi; cena je uz vrednost */}
          <dl className="grid grid-cols-2 gap-x-4 border-t border-white/10 pt-5 sm:gap-x-6">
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

          {/* „Besplatan“ je već u natpisu dugmeta; uz njega samo link ka izbeljivanju */}
          <div className="mt-7 flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
            <Link href={`${bookHref}?usluga=prvi-pregled`} data-track="booking_cta_click" className="btn btn-primary btn-lg lg:py-3">
              <CalendarCheck className="h-5 w-5" /> {w.cta}
            </Link>
            <Link href={moreHref} className="group inline-flex min-h-11 items-center gap-1.5 self-start font-medium text-brand-300 transition hover:text-white sm:self-auto">
              {w.more} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
