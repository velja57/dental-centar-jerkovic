import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, CalendarCheck, CalendarClock, ChevronRight, Clock, MapPin, Phone, Siren, Sparkles } from "@/components/site/icons";
import { GoogleIcon, ViberIcon, WhatsAppIcon } from "@/components/site/BrandIcons";
import { DentalIcon } from "@/components/site/DentalIcon";
import { HeroCta } from "@/components/site/HeroCta";
import { HoursList } from "@/components/site/HoursList";
import { JsonLd } from "@/components/site/JsonLd";
import { AmbulanceNote } from "@/components/site/AmbulanceNote";
import { KidsSection } from "@/components/site/KidsSection";
import { MapFacade } from "@/components/site/MapFacade";
import { NextSlotCard } from "@/components/site/NextSlot";
import { HeroPhoto } from "@/components/site/HeroPhoto";
import { DoctorPortrait, FaqList, Stars } from "@/components/site/ui";
import { WhiteningSection } from "@/components/site/WhiteningSection";
import { clinic, mapsDirectionsUrl, mapsEmbedUrl, telLink, viberLink, waLink } from "@/content/clinic";
import { generalFaq } from "@/content/faq";
import { images } from "@/content/images";
import { categories } from "@/content/services";
import { kidsReview } from "@/content/reviews";
import { teamContent, type TeamMember } from "@/content/team";
import { getNextAvailable } from "@/lib/availability";
import { fill, getDict } from "@/lib/dictionaries";
import { featuredReview, getReviews } from "@/lib/google-reviews";
import { alternates, href, serviceCategoryHref, type Locale } from "@/lib/i18n";
import { faqJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { getActiveDoctors, getActiveServices } from "@/lib/public-data";
import { doctorTitle } from "@/lib/site";

// Stranica se osvežava na 5 min; „prvi slobodan termin“ se pored toga uvek proverava u pregledaču (NextSlot).
export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);
  return { title: { absolute: t.meta.siteTitle }, description: t.meta.siteDescription, alternates: alternates(locale, "home") };
}

// Dve glavne oblasti idu prve među oblastima (dečja stomatologija ima i svoju sekciju na početnoj)
const FEATURED = ["decja", "ortodoncija"];
const homeCategories = [...categories.filter((c) => FEATURED.includes(c.key)), ...categories.filter((c) => !FEATURED.includes(c.key))];

// Traka ispod velike fotografije: ćelija i kvadrat sa ikonicom (od tableta)
// Telefon: bez kvadrata sa ikonicom, da traka bude niska i prvi slobodan termin stane na prvi ekran
const FACT = "flex flex-col items-center justify-center gap-4 px-2 py-3.5 text-center sm:flex-row sm:justify-start sm:px-5 sm:py-5 sm:text-left lg:px-6";
const FACT_ICON = "hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 sm:flex";

/** „14 recenzija“, „22 recenzije“, „21 recenzija“; na engleskom „14 reviews“. */
function countLabel(n: number, words: readonly [string, string, string], locale: Locale) {
  if (locale === "en") return `${n} ${n === 1 ? words[0] : words[1]}`;
  const d = n % 10;
  const h = n % 100;
  const word = d === 1 && h !== 11 ? words[0] : d >= 2 && d <= 4 && (h < 12 || h > 14) ? words[1] : words[2];
  return `${n} ${word}`;
}

/*
 * Redosled početne (skraćeno 17. 12. 2026. na zahtev korisnika: manje sekcija i teksta):
 * hero sa trakom (ocena, kasno radno vreme, prvi slobodan termin) → usluge → za najmlađe → ko vas leči → izbeljivanje
 * → česta pitanja → gde smo. Svaka stvar se kaže jednom: besplatan pregled na dugmetu, tri specijalnosti u podnaslovu,
 * ocena u traci. Naslovi sekcija su uz levu ivicu, pa oko prati jednu liniju od vrha do dna.
 * Zakazivanje je u zaglavlju, na vrhu, u uslugama, kod dece, u izbeljivanju, u lokaciji i u traci na dnu telefona.
 * Razmak sekcija, isto pravilo na celom sajtu: na telefonu 32 px gore i dole (py-8), od tableta 80 px (md:py-20).
 */
export default async function HomePage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);
  const [svcs, docs, next, rv] = await Promise.all([getActiveServices(), getActiveDoctors(), getNextAvailable("prvi-pregled"), getReviews(locale)]);

  const bookHref = href(locale, "booking");
  const teamHref = href(locale, "team");
  // Ocena i broj recenzija sa Google-a (uživo kada je podešen ključ, inače poslednja ručna provera)
  const ratingValue = Math.round(rv.rating * 10) / 10;
  const rating = locale === "sr" ? String(ratingValue).replace(".", ",") : String(ratingValue);
  const faq = generalFaq[locale];
  const kidsFree = svcs.find((s) => s.slug === "prvi-pregled-deteta")?.priceType === "free";
  const doctorRef = (specialty: TeamMember["specialty"]) => {
    const d = docs.find((x) => teamContent(x.slug)?.specialty === specialty);
    const c = d && teamContent(d.slug);
    return d && c
      ? { name: d.name, title: doctorTitle(d.name, locale), role: c.role[locale].toLowerCase(), photo: c.photo?.src, href: `${teamHref}#${d.slug}` }
      : undefined;
  };
  const kidsDoc = doctorRef("pedijatrija");
  // Lokalni pregled (npm run dev): vide se i mesta za fotografije koje još nisu stigle; na javnom sajtu ne
  const preview = process.env.NODE_ENV !== "production";
  const photoSoon = locale === "sr" ? "Ovde ide fotografija doktora" : "Doctor's photo goes here";

  // Recenzija o doktoru za levu kolonu sekcije „Ko vas leči“ (ručno izabrana, ili isti tekst uživo sa Google-a)
  const teamReview = featuredReview(rv, locale);
  const ratingSummary = fill(t.home.ratingSummary, { count: countLabel(rv.count, t.heroReview.reviewWords, locale) });

  return (
    <>
      <JsonLd data={[websiteJsonLd(locale), faqJsonLd(faq)]} />

      {/* ——— VRH: velika fotografija, zaglavlje je providno preko nje. Do 1280 px fotografija je gore, a tekst
          ispod lica; na računaru je fotografija desno od teksta, a vrh je nizak toliko da se bela traka sa
          prvim slobodnim terminom vidi na prvom ekranu (i na 1536×730). Isečci i brojevi: HeroPhoto.tsx ——— */}
      <section className="relative -mt-[68px] overflow-hidden rounded-b-[2rem] bg-brand-950 sm:rounded-b-[2.75rem]">
        <div className="absolute inset-x-0 top-11 aspect-[5/4] sm:aspect-[3840/2060] xl:inset-y-0 xl:top-0 xl:left-[34%] xl:aspect-auto">
          <HeroPhoto photo={images.familyThree} alt={images.familyThree.alt[locale]} />
          {/* Telefon i tablet: vrh fotografije se pretapa u zaglavlje, a ispod brade u tamnoplavu, gde počinje naslov */}
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-10 bg-linear-to-b from-brand-950 to-transparent xl:hidden" />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 -bottom-px bg-linear-to-b from-transparent from-[63%] via-brand-950/85 via-[73%] to-brand-950 sm:from-[47%] sm:via-[57%] sm:to-[78%] xl:hidden"
          />
        </div>
        {/* Računar: tamnoplavi preliv sleva, ispod teksta; lica desno ostaju čista */}
        <div aria-hidden="true" className="absolute inset-0 hidden bg-linear-to-r from-brand-950 from-[34%] via-brand-950/85 via-[46%] to-brand-950/0 to-[55%] xl:block" />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-brand-950/60 to-transparent" />

        {/* Naslov počinje ispod brade: 44 px (vrh fotografije) + visina do brade u isečku + 32 px razmaka.
            Računar: visina = ekran minus vidljivi deo bele trake, sadržaj centriran između menija i trake */}
        <div className="container-page relative flex flex-col pt-[calc(4.75rem+50.5vw)] pb-24 sm:pt-[calc(4.75rem+25.1vw)] sm:pb-32 xl:min-h-[min(54rem,calc(100svh-3rem))] xl:justify-center xl:pt-27 xl:pb-30">
          <div className="max-w-[46rem] animate-fade-up">
            {/* Kratak naslov u dva reda (drugi plav), pa podnaslov sa ključnim rečima usluga, i na telefonu */}
            <h1 className="text-[2.5rem] leading-[1.04] font-semibold tracking-[-0.032em] text-white sm:text-[3.75rem] xl:text-[clamp(3.75rem,4.6vw,4.5rem)]">
              {t.hero.titleA} <span className="block text-balance text-brand-300">{t.hero.titleB}</span>
            </h1>
            <p className="mt-4 max-w-[34rem] text-base leading-relaxed text-balance text-white/80 sm:mt-6 sm:text-lg xl:text-xl">{t.hero.subtitle}</p>
            {/* Besplatan prvi pregled je unapred izabran (na zakazivanju stoji „Promeni“ za drugu uslugu) */}
            <HeroCta className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap">
              <Link href={`${bookHref}?usluga=prvi-pregled`} data-track="booking_cta_click" className="btn btn-primary btn-lg">
                <CalendarCheck className="h-5 w-5" /> {t.hero.bookCta}
              </Link>
              <a href={telLink} className="btn btn-lg border border-white/30 text-white hover:border-white/60 hover:bg-white/10">
                <Phone className="h-5 w-5" />
                <span>
                  <span className="sr-only">{t.hero.callCta}</span> {clinic.phoneDisplay}
                </span>
              </a>
            </HeroCta>
          </div>
        </div>
      </section>

      {/* Traka ispod fotografije: ocena sa Google-a (vodi na sve recenzije), kasno radno vreme i prvi slobodan termin
          (vodi pravo na unos podataka za taj termin) */}
      <div className="container-page relative z-10 -mt-16 pb-8 sm:-mt-20 md:pb-0">
        <div data-reveal="" className="grid grid-cols-2 overflow-hidden rounded-[1.75rem] bg-white shadow-lift ring-1 ring-slate-900/5 lg:grid-cols-[1fr_1fr_1.3fr]">
          <a href={clinic.google.reviewsUrl} target="_blank" rel="noopener" data-track="reviews_click" className={`${FACT} group transition hover:bg-brand-50/60 focus-visible:-outline-offset-4`}>
            <span className={FACT_ICON}>
              <GoogleIcon className="h-6 w-6" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center justify-center gap-2 sm:justify-start">
                <span className="text-base leading-tight font-semibold text-ink tabular-nums sm:text-xl">{rating}</span>
                <Stars rating={rv.rating} className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
              <span className="mt-0.5 block text-[13px] leading-snug text-slate-600 sm:text-sm">
                {ratingSummary}
                <ArrowUpRight className="ml-1 hidden h-3.5 w-3.5 text-slate-400 transition group-hover:text-brand-600 sm:inline" />
              </span>
              <span className="sr-only">{t.heroReview.allReviews}</span>
            </span>
          </a>
          <div className={`${FACT} border-l border-slate-100`}>
            <span className={FACT_ICON}>
              <Clock className="h-6 w-6" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] leading-tight font-semibold text-ink sm:text-base">{t.home.lateHours.title}</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-slate-600 sm:text-sm">{t.home.lateHours.text}</span>
            </span>
          </div>
          <NextSlotCard
            initial={next}
            locale={locale}
            fallback={t.hero.seeSlots}
            leadMinutes={clinic.booking.minLeadMinutes}
            bookHref={bookHref}
            service="prvi-pregled"
            tone="dark"
            className="group col-span-2 flex items-center gap-4 bg-brand-700 px-5 py-4 text-white transition hover:bg-brand-800 focus-visible:outline-white focus-visible:-outline-offset-[7px] sm:px-6 sm:py-5 lg:col-span-1"
            icon={
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                <CalendarClock className="h-6 w-6" />
              </span>
            }
            label={t.hero.nextSlotLabel}
            note={t.hero.nextSlotService}
            trailing={<ArrowRight className="ml-auto h-5 w-5 shrink-0 transition group-hover:translate-x-1" />}
          />
        </div>
      </div>

      {/* ——— USLUGE: sedam oblasti (ikonica, naziv, par reči) i kartica za one koji nisu sigurni. Cela kartica je link.
          Cene su u cenovniku (link uz naslov) i na stranicama oblasti ——— */}
      <section data-reveal="" className="py-8 md:py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-1">
            <h2 className="h2">
              {t.home.treatments.titleA} <span className="accent">{t.home.treatments.titleB}</span>
            </h2>
            <Link href={href(locale, "prices")} className="group inline-flex min-h-11 items-center gap-1.5 font-medium text-brand-700 hover:text-brand-800">
              {t.home.treatments.pricesLink} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
          <ul className="mt-6 grid gap-2.5 sm:mt-10 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {homeCategories.map((cat) => (
              <li key={cat.key}>
                <Link
                  href={serviceCategoryHref(locale, cat.key)}
                  className="group flex h-full items-center gap-4 rounded-2xl bg-sand-50 p-3.5 ring-1 ring-transparent transition duration-300 hover:bg-white hover:shadow-lift hover:ring-slate-900/5 sm:p-4"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-brand-600 transition duration-300 group-hover:bg-brand-600 group-hover:text-white">
                    <DentalIcon name={cat.icon} className="ico-live h-7 w-7" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="leading-snug font-semibold text-ink">{cat.title[locale]}</h3>
                    <p className="mt-0.5 text-sm leading-snug text-slate-600">{cat.hint[locale]}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:text-brand-600 sm:hidden 2xl:block" />
                </Link>
              </li>
            ))}
            {/* Osmo polje mreže (4 × 2): prečica za one koji ne znaju koju oblast da izaberu */}
            <li>
              <Link
                href={`${bookHref}?usluga=prvi-pregled`}
                data-track="booking_cta_click"
                className="group flex h-full items-center gap-4 rounded-2xl bg-brand-700 p-3.5 text-white transition hover:bg-brand-800 sm:p-4"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <Sparkles className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block leading-snug font-semibold">{t.home.treatments.notSure.title}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-white/85">{t.home.treatments.notSure.cta}</span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 transition group-hover:translate-x-0.5" />
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* ——— ZA NAJMLAĐE: ponuda za roditelje sa svojim dugmetom (pregled deteta je unapred izabran) ——— */}
      <KidsSection
        t={t}
        locale={locale}
        bookHref={bookHref}
        free={kidsFree}
        more={{ href: serviceCategoryHref(locale, "decja"), label: t.kids.more }}
        doctor={kidsDoc && { ...kidsDoc, review: { author: kidsReview.author, text: kidsReview.text[locale] } }}
      />

      {/* ——— KO VAS LEČI: portret, ime i uloga (biografije su na stranici Tim). Tri kolone i na telefonu.
          Od 1280 px naslov je levo, a portreti desno (veći nego ranije, jer je leva kolona uža). Ispod naslova je prava
          Google recenzija o doktoru, da leva kolona nije prazna; do 1280 px nje nema, tamo ništa ne zjapi.
          Sekcija staje u jedan ekran (oko 600 px na 1536 px). Portreti izlaze jedan za drugim kada uđu u ekran ——— */}
      <section data-reveal="" className="py-8 md:py-20">
        <div className="container-page xl:grid xl:grid-cols-[minmax(0,0.5fr)_minmax(0,1.5fr)] xl:gap-x-12">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-1 xl:block">
            <h2 className="h2">{t.teamSection.title}</h2>
            {/* Recenzija: samo na računaru (od 1280 px) */}
            <figure className="rise mt-6 hidden rounded-3xl bg-sand-50 p-6 min-[1440px]:p-7 xl:block" style={{ "--d": "360ms" } as CSSProperties}>
              <Stars rating={teamReview.rating} className="h-4 w-4" />
              <blockquote className="mt-3 text-base leading-relaxed text-ink min-[1440px]:mt-3.5 min-[1440px]:text-lg">
                {t.heroReview.quote[0]}
                {teamReview.text}
                {t.heroReview.quote[1]}
              </blockquote>
              <figcaption className="mt-4 flex min-[1440px]:mt-5 items-center gap-2.5 text-sm leading-snug text-slate-600">
                <GoogleIcon className="h-5 w-5 shrink-0" />
                <span>
                  <span className="font-semibold text-ink">{teamReview.author}</span>
                  {teamReview.about && <span className="block">{teamReview.about}</span>}
                </span>
              </figcaption>
            </figure>
            <Link href={teamHref} className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 font-medium text-brand-700 hover:text-brand-800 xl:mt-2">
              {t.teamSection.cta} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3 sm:mt-10 sm:gap-6 md:gap-8 xl:mt-0 xl:gap-6">
            {docs.map((d, i) => {
              const c = teamContent(d.slug);
              return (
                <Link key={d.id} href={`${teamHref}#${d.slug}`} className="rise group" style={{ "--d": `${i * 120}ms` } as CSSProperties}>
                  <DoctorPortrait
                    name={d.name}
                    photo={c?.photo?.src}
                    alt={c?.photo?.alt[locale]}
                    sizes="(min-width: 1280px) 22vw, 30vw"
                    note={preview ? photoSoon : undefined}
                  />
                  <h3 className="mt-3 text-[15px] leading-snug font-semibold text-ink transition group-hover:text-brand-700 sm:mt-5 sm:text-xl">
                    {doctorTitle(d.name, locale)}
                  </h3>
                  <p className="mt-1 text-[13px] leading-snug font-medium text-brand-700 sm:text-sm">{c?.role[locale]}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ——— IZBELJIVANJE ZUBA: pre i posle, dva načina sa cenom i zakazivanje ——— */}
      <WhiteningSection t={t} locale={locale} bookHref={bookHref} moreHref={serviceCategoryHref(locale, "estetika")} services={svcs} />

      {/* ——— ČESTA PITANJA (bela, kao i tim i panel iznad) ——— */}
      <section className="py-8 md:py-20">
        <div className="container-page grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
          <h2 className="h2">{t.faqSection.title}</h2>
          <FaqList items={faq} />
        </div>
      </section>

      {/* ——— GDE SMO (sa hitnim slučajevima) ———
           Levo kartica: adresa, radno vreme i dugmad. Desno mapa, a ispod nje hitni slučajevi.
           Telefon: kartica, hitni slučajevi, mapa. */}
      <section data-reveal="" className="bg-sand-50 py-8 md:py-20">
        <div className="container-page">
          <h2 className="h2">{t.location.title}</h2>
          {/* Od tableta dve kolone: kartica levo, mapa i hitno desno (bez prazne mape preko cele širine) */}
          <div className="mt-6 grid gap-6 sm:mt-10 md:grid-cols-[1fr_1.15fr] md:grid-rows-[1fr_auto]">
            <div className="card flex flex-col p-6 sm:p-8 md:row-span-2">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-ink">
                <MapPin className="h-5 w-5 text-brand-600" /> {t.common.address}
              </h3>
              <p className="mt-2 text-[15px] text-slate-700">
                {clinic.address.street}, {clinic.address.postalCode} {clinic.address.city}, {clinic.address.region}
              </p>
              <div className="mt-1 flex flex-wrap gap-x-5">
                <a href={mapsDirectionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800">
                  {t.common.openInMaps} <ArrowUpRight className="h-4 w-4" />
                </a>
                <Link href={href(locale, "directions")} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800">
                  {t.location.directionsPage} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <h3 className="mt-5 flex items-center gap-2 text-lg font-semibold text-ink">
                <Clock className="h-5 w-5 text-brand-600" /> {t.common.hours}
              </h3>
              {/* Dani sa istim radnim vremenom u jednom redu (3 reda umesto 7); dani i sati blizu jedni drugima */}
              <div className="mt-3 max-w-md">
                <HoursList locale={locale} closedLabel={t.common.closed} status grouped />
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row md:mt-auto md:flex-col md:pt-7 xl:flex-row">
                <Link href={`${bookHref}?usluga=prvi-pregled`} data-track="booking_cta_click" className="btn btn-primary flex-1">
                  <CalendarCheck className="h-4 w-4" /> {t.hero.bookCta}
                </Link>
                <a href={telLink} className="btn btn-outline flex-1">
                  <Phone className="h-4 w-4" /> {clinic.phoneDisplay}
                </a>
              </div>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 text-sm font-semibold text-slate-600">
                {t.location.writeUs}
                <a href={waLink(t.wa.greeting)} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1.5 text-[#0F7A41] hover:underline">
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                </a>
                <a href={viberLink} className="inline-flex min-h-11 items-center gap-1.5 text-[#5b48d6] hover:underline">
                  <ViberIcon className="h-4 w-4" /> Viber
                </a>
              </p>
              {/* Samo engleska verzija: pacijenti iz inostranstva (opširnije na stranici Kontakt) */}
              {locale === "en" && (
                <p className="text-sm text-slate-600">
                  {t.abroad.title}{" "}
                  <a href={waLink(t.wa.abroad)} target="_blank" rel="noopener" className="font-medium text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-600">
                    {t.abroad.cta}
                  </a>
                </p>
              )}
            </div>
            <div className="flex gap-3 rounded-[1.75rem] bg-coral-50 p-5 ring-1 ring-coral-100 sm:p-6 md:col-start-2 md:row-start-2">
              <Siren className="mt-0.5 h-5 w-5 shrink-0 text-coral-600" />
              <div className="text-sm leading-relaxed text-slate-700 xl:text-[15px]">
                <p>
                  <strong className="text-ink">{t.emergency.title}</strong> {t.emergency.text}
                </p>
                <AmbulanceNote text={t.emergency.danger} className="mt-2" />
              </div>
            </div>
            <div className="md:col-start-2 md:row-start-1">
              <MapFacade embedUrl={mapsEmbedUrl} title={clinic.mapsQuery} buttonLabel={t.common.showMap} note={t.common.mapNote} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
