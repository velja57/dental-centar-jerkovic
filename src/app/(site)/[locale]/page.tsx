import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarClock,
  ChevronRight,
  CircleCheck,
  Clock,
  MapPin,
  Phone,
  Siren,
  Smile,
  Sparkles,
  Star,
  Users,
} from "@/components/site/icons";
import { AboutIntro } from "@/components/site/AboutIntro";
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
import { DoctorPortrait, FaqList, SectionHeading, Stars } from "@/components/site/ui";
import { StepsSection } from "@/components/site/StepsSection";
import { WhiteningSection } from "@/components/site/WhiteningSection";
import { clinic, mapsDirectionsUrl, mapsEmbedUrl, telLink, viberLink, waLink } from "@/content/clinic";
import { generalFaq } from "@/content/faq";
import { images } from "@/content/images";
import { categories } from "@/content/services";
import { kidsReview } from "@/content/reviews";
import { teamContent, type TeamMember } from "@/content/team";
import { getNextAvailable } from "@/lib/availability";
import { fill, getDict } from "@/lib/dictionaries";
import { getReviews } from "@/lib/google-reviews";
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

// Činjenice u traci ispod velike fotografije (redom kao t.home.facts)
const FACT_ICONS = [CalendarCheck, Users, Clock];
// Dve glavne oblasti idu prve među oblastima (dečja stomatologija ima i svoju sekciju na početnoj)
const FEATURED = ["decja", "ortodoncija"];
const homeCategories = [...categories.filter((c) => FEATURED.includes(c.key)), ...categories.filter((c) => !FEATURED.includes(c.key))];

/** „14 recenzija“, „22 recenzije“, „21 recenzija“; na engleskom „14 reviews“. */
function countLabel(n: number, words: readonly [string, string, string], locale: Locale) {
  if (locale === "en") return `${n} ${n === 1 ? words[0] : words[1]}`;
  const d = n % 10;
  const h = n % 100;
  const word = d === 1 && h !== 11 ? words[0] : d >= 2 && d <= 4 && (h < 12 || h > 14) ? words[1] : words[2];
  return `${n} ${word}`;
}

/*
 * Redosled početne (raspored po uzorima koje je izabrao korisnik): velika fotografija sa trakom činjenica i prvim slobodnim terminom
 * → O nama (rečenica koja se boji na skrol) → usluge → za najmlađe → tim → izbeljivanje zuba (pre i posle, nijanse)
 * → 3 laka koraka (put do zakazivanja, odmah pred pitanjima) → česta pitanja → kontakt i lokacija
 * (cene su na stranici Cenovnik i na stranicama oblasti; na početnoj je samo link ka cenovniku u uvodu usluga).
 * Zakazivanje je u zaglavlju, na vrhu, u uslugama, u koracima, u izbeljivanju, u kontaktu i u traci na dnu ekrana na telefonu.
 * Razmak između sekcija na telefonu (do 768 px): 28 px ispod poslednjeg sadržaja (pb-7) + 36 px iznad naslova sledeće
 * sekcije (pt-9), pa je od sadržaja do vrha slova naslova svuda oko 73 px. Izbeljivanje nema svoj razmak (tamni panel
 * stoji u traci), pa tim ispod i koraci iznad njega zadržavaju 64 px; „O nama“ zadržava 64 px ispod trake sa činjenicama.
 * Od tableta naviše sve sekcije imaju 80 + 80 px (md:py-20).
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
  const firstFree = svcs.find((s) => s.slug === "prvi-pregled")?.priceType === "free";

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
            {/* Ispod dugmadi: roditelj ide pravo na prvi pregled deteta (dr Ana), a ko ima bol, zove telefonom.
                Do 1280 px je tu i ocena sa Google-a (na računaru je kartica desno dole). */}
            <ul className="mt-5 flex flex-col text-[15px] text-white/75 sm:mt-6 sm:flex-row sm:flex-wrap sm:gap-x-7">
              <li>
                <Link
                  href={`${bookHref}?usluga=prvi-pregled-deteta`}
                  data-track="booking_cta_click"
                  className="group inline-flex min-h-11 items-center gap-2.5 transition hover:text-white"
                >
                  <Smile className="h-5 w-5 shrink-0 text-brand-300" />
                  {/* Na uskom telefonu red se lomi posle pitanja, a „Prvi pregled deteta →“ ostaje u jednom komadu */}
                  <span>
                    {t.hero.kidsQ}{" "}
                    <span className="whitespace-nowrap">
                      <span className="font-semibold text-white underline decoration-white/30 underline-offset-4 transition group-hover:decoration-white">
                        {t.hero.kidsLink}
                      </span>
                      <ArrowRight className="ml-1.5 inline h-4 w-4 align-[-3px] text-white/60 transition group-hover:translate-x-0.5 group-hover:text-white" />
                    </span>
                  </span>
                </Link>
              </li>
              <li>
                <a href={telLink} className="group inline-flex min-h-11 items-center gap-2.5 transition hover:text-white">
                  <Siren className="h-5 w-5 shrink-0 text-coral-300" />
                  <span>
                    {t.hero.painQ}{" "}
                    <span className="font-semibold text-coral-300 underline decoration-coral-300/40 underline-offset-4 transition group-hover:decoration-coral-300">
                      {t.hero.painLink}
                    </span>
                  </span>
                </a>
              </li>
              <li className="xl:hidden">
                <a
                  href={clinic.google.reviewsUrl}
                  target="_blank"
                  rel="noopener"
                  data-track="reviews_click"
                  className="inline-flex min-h-11 items-center gap-2.5 text-white/80"
                >
                  <Star className="h-5 w-5 shrink-0 fill-amber-400 text-amber-400" />
                  <span>
                    <strong className="font-semibold text-white">{rating}</strong> · {ratingSummary}
                  </span>
                </a>
              </li>
            </ul>
          </div>

          {/* Ocena sa Google-a (vodi na sve recenzije) */}
          <a
            href={clinic.google.reviewsUrl}
            target="_blank"
            rel="noopener"
            data-track="reviews_click"
            className="group absolute right-8 bottom-32 hidden w-64 rounded-[1.75rem] bg-white p-5 shadow-lift transition hover:-translate-y-1 xl:block"
          >
            <span className="flex items-start justify-between">
              <span className="text-5xl leading-none font-semibold tracking-tight text-ink tabular-nums">{rating}</span>
              <ArrowUpRight className="h-5 w-5 text-slate-400 transition group-hover:text-brand-600" />
            </span>
            <Stars rating={rv.rating} className="mt-3 h-4 w-4" />
            <span className="mt-3 flex items-center gap-2 text-sm text-slate-600">
              <GoogleIcon className="h-4 w-4 shrink-0" /> {ratingSummary}
            </span>
            <span className="sr-only">{t.heroReview.allReviews}</span>
          </a>
        </div>
      </section>

      {/* Traka ispod fotografije: tri činjenice i prvi slobodan termin (vodi pravo na unos podataka za taj termin) */}
      <div className="container-page relative z-10 -mt-16 sm:-mt-20">
        <div data-reveal="" className="grid grid-cols-3 overflow-hidden rounded-[1.75rem] bg-white shadow-lift ring-1 ring-slate-900/5 lg:grid-cols-[1fr_1fr_1fr_1.3fr]">
          {t.home.facts.map((f, i) => {
            const Icon = FACT_ICONS[i] ?? CircleCheck;
            return (
              <div key={f.title} className="flex flex-col items-center gap-2 border-slate-100 px-2 py-4 text-center not-first:border-l sm:flex-row sm:gap-4 sm:px-5 sm:py-5 sm:text-left lg:px-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 sm:h-12 sm:w-12">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] leading-tight font-semibold text-ink sm:text-base">{f.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-slate-600 sm:text-sm">{f.text}</span>
                </span>
              </div>
            );
          })}
          <NextSlotCard
            initial={next}
            locale={locale}
            fallback={t.hero.seeSlots}
            leadMinutes={clinic.booking.minLeadMinutes}
            bookHref={bookHref}
            service="prvi-pregled"
            tone="dark"
            className="group col-span-3 flex items-center gap-4 bg-brand-700 px-5 py-4 text-white transition hover:bg-brand-800 focus-visible:outline-white focus-visible:-outline-offset-[7px] sm:px-6 sm:py-5 lg:col-span-1"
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

      {/* ——— O NAMA: rečenica koja se boji dok se skroluje i dugme ka timu ——— */}
      <section data-reveal="" className="pt-16 pb-7 md:py-20">
        <div className="container-page">
          <AboutIntro
            text={t.home.about.title}
            left={{ src: images.consultation.src, alt: images.consultation.alt[locale] }}
            right={{ src: images.kidDentist.src, alt: images.kidDentist.alt[locale] }}
          >
            <div className="mt-10 flex justify-center">
              <Link href={teamHref} className="btn btn-outline btn-lg">
                {t.home.about.cta} <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </AboutIntro>
        </div>
      </section>

      {/* ——— USLUGE: sedam oblasti i kartica za one koji nisu sigurni. Bez cena: one su u cenovniku (link u uvodu)
           i na stranicama oblasti, a besplatan prvi pregled je u traci na vrhu i u plavoj kartici.
           Od sm naviše kompaktne kartice: ikonica levo od naziva, opis ispod, cela kartica je link (strelica u uglu).
           Telefon: lista u jednoj koloni (ikonica, naziv, par reči šta oblast obuhvata, strelica) ——— */}
      <section data-reveal="" className="bg-sand-50 pt-9 pb-7 md:py-20">
        <div className="container-page">
          <div className="max-w-2xl lg:mx-auto lg:text-center">
            <h2 className="h2">
              {t.home.treatments.titleA} <span className="accent block">{t.home.treatments.titleB}</span>
            </h2>
            <p className="lead mt-4">
              {t.servicesSection.subtitle}{" "}
              <Link
                href={href(locale, "prices")}
                className="group font-medium whitespace-nowrap text-brand-700 underline decoration-brand-700/30 underline-offset-4 transition hover:decoration-brand-700"
              >
                {t.home.treatments.pricesLink}
                <ArrowRight className="ml-1 inline-block h-4 w-4 align-[-0.125em] transition group-hover:translate-x-0.5" />
              </Link>
            </p>
          </div>
          <ul className="mt-8 grid gap-2.5 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {homeCategories.map((cat) => (
              <li key={cat.key}>
                <Link
                  href={serviceCategoryHref(locale, cat.key)}
                  className="group relative flex h-full items-center gap-4 rounded-2xl bg-white py-3.5 pr-3 pl-3.5 ring-1 ring-slate-900/5 transition duration-300 hover:shadow-lift sm:grid sm:grid-cols-[3.5rem_1fr] sm:content-start sm:gap-x-4 sm:gap-y-3 sm:rounded-[1.5rem] sm:p-6 sm:hover:-translate-y-1"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 transition duration-300 group-hover:bg-brand-600 group-hover:text-white sm:h-14 sm:w-14">
                    <DentalIcon name={cat.icon} className="ico-live h-7 w-7 sm:h-8 sm:w-8" />
                  </span>
                  <div className="min-w-0 flex-1 sm:pr-6">
                    <h3 className="leading-snug font-semibold text-ink sm:text-lg">{cat.title[locale]}</h3>
                    <p className="mt-0.5 text-sm text-slate-600 sm:hidden">{cat.hint[locale]}</p>
                  </div>
                  <p className="hidden text-[15px] leading-relaxed text-slate-600 sm:col-span-2 sm:block">{cat.short[locale]}</p>
                  <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:text-brand-600 sm:hidden" />
                  <ArrowUpRight className="absolute top-5 right-5 hidden h-5 w-5 text-slate-400 transition group-hover:text-brand-600 sm:block" />
                </Link>
              </li>
            ))}
            {/* Na računaru osmo polje mreže (4 × 2): kratak tekst, da kartica ne bude viša od oblasti pored nje */}
            <li>
              <div className="relative flex h-full flex-col rounded-2xl bg-brand-700 p-5 text-white sm:rounded-[1.5rem] sm:p-6">
                <Sparkles className="absolute top-5 right-5 h-7 w-7 text-brand-200" strokeWidth={1.25} />
                <h3 className="pr-10 text-lg leading-snug font-semibold">{t.home.treatments.notSure.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-white/85">{t.home.treatments.notSure.text}</p>
                <div className="mt-auto pt-4">
                  <Link
                    href={`${bookHref}?usluga=prvi-pregled`}
                    data-track="booking_cta_click"
                    className="btn w-full bg-white text-[15px] text-brand-700 hover:bg-brand-50"
                  >
                    {t.home.treatments.notSure.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </section>

      {/* ——— ZA NAJMLAĐE: ponuda za roditelje sa svojim dugmetom (pregled deteta je unapred izabran).
           Dole na telefonu 16 px: poslednji link ima polje za dodir od 44 px, pa je ispod teksta i tako 28 px ——— */}
      <KidsSection
        className="pt-9 pb-4 md:py-20"
        t={t}
        locale={locale}
        bookHref={bookHref}
        free={kidsFree}
        more={{ href: serviceCategoryHref(locale, "decja"), label: t.kids.more }}
        doctor={kidsDoc && { ...kidsDoc, review: { author: kidsReview.author, text: kidsReview.text[locale] } }}
      />

      {/* ——— TIM: pojedinačni portreti (bez fotografije: kartica u boji doktora). Telefon: doktori jedan ispod drugog,
           portret levo i tekst desno (bez klizanja u stranu); od md tri kolone ispod naslova. Od 1280 px naslov, uvod i
           dugme su u levoj koloni (kao kod čestih pitanja), a portreti desno, pa sekcija staje u jedan ekran i ima
           iste ivice kao ostale ——— */}
      <section className="bg-sand-50 pt-9 pb-16 md:py-20">
        <div className="container-page xl:grid xl:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)] xl:grid-rows-[auto_1fr] xl:gap-x-14">
          <div className="xl:col-start-1 xl:row-start-1">
            <SectionHeading title={t.teamSection.title} subtitle={t.teamSection.subtitle} align="left" />
          </div>
          <div className="mt-8 flex flex-col gap-7 sm:mt-10 md:grid md:grid-cols-3 md:gap-8 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mt-0 xl:gap-6">
            {docs.map((d) => {
              const c = teamContent(d.slug);
              return (
                <Link key={d.id} href={`${teamHref}#${d.slug}`} className="group flex items-center gap-5 sm:gap-6 md:flex-col md:items-stretch md:gap-0">
                  <div className="w-[38%] max-w-44 shrink-0 md:w-auto md:max-w-none">
                    <DoctorPortrait
                      name={d.name}
                      photo={c?.photo?.src}
                      alt={c?.photo?.alt[locale]}
                      sizes="(min-width: 1280px) 20vw, (min-width: 768px) 30vw, 38vw"
                      note={preview ? photoSoon : undefined}
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xl font-semibold text-ink transition group-hover:text-brand-700 md:mt-6">{doctorTitle(d.name, locale)}</h3>
                    <p className="mt-1 text-sm font-medium text-brand-700">{c?.role[locale]}</p>
                    <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{c?.short[locale]}</p>
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="mt-10 xl:col-start-1 xl:row-start-2 xl:mt-8">
            <Link href={teamHref} className="btn btn-outline">
              {t.teamSection.cta} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ——— IZBELJIVANJE ZUBA: pre i posle, izbor nijanse, dva načina i zakazivanje ——— */}
      <WhiteningSection
        t={t}
        locale={locale}
        bookHref={bookHref}
        servicesHref={href(locale, "services")}
        moreHref={serviceCategoryHref(locale, "estetika")}
        services={svcs}
      />

      {/* ——— 3 LAKA KORAKA do termina, odmah iznad čestih pitanja: put se pali korak po korak do zakazivanja besplatnog pregleda ——— */}
      <StepsSection t={t} bookHref={bookHref} />

      {/* ——— ČESTA PITANJA (bela, između peščanih koraka i kontakta) ——— */}
      <section className="pt-9 pb-7 md:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading title={t.faqSection.title} align="left" />
            <p className="lead mt-4">
              {t.faqSection.more.lead}{" "}
              <a href={telLink} className="font-medium text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-600">
                {t.faqSection.more.call}
              </a>{" "}
              {t.faqSection.more.or}{" "}
              <a href={waLink(t.wa.greeting)} target="_blank" rel="noopener" className="font-medium text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-600">
                {t.faqSection.more.write}
              </a>
              {t.faqSection.more.tail}
            </p>
          </div>
          <FaqList items={faq} />
        </div>
      </section>

      {/* ——— KONTAKT I LOKACIJA (sa hitnim slučajevima) ———
           Levo kartica: adresa, radno vreme i dugmad. Desno mapa, a ispod nje hitni slučajevi, pa su kolone iste visine
           (ranije je prazna mapa bila visoka koliko i cela kartica). Telefon: kartica, hitni slučajevi, mapa. */}
      <section data-reveal="" className="bg-sand-50 pt-9 pb-7 md:py-20">
        <div className="container-page">
          <SectionHeading title={t.location.title} subtitle={fill(t.location.subtitle, { nearby: clinic.nearby[locale] })} align="center-lg" />
          {/* Od tableta dve kolone: kartica levo, mapa i hitno desno (bez prazne mape preko cele širine) */}
          <div className="mt-8 grid gap-6 sm:mt-10 md:grid-cols-[1fr_1.15fr] md:grid-rows-[1fr_auto]">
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
