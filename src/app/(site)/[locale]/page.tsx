import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  CircleCheck,
  Clock,
  HeartHandshake,
  ListChecks,
  MapPin,
  Phone,
  ReceiptText,
  Search,
  Siren,
  Sparkles,
  Star,
  Tooth,
  UserRound,
  Users,
} from "@/components/site/icons";
import { AboutIntro } from "@/components/site/AboutIntro";
import { BeforeAfter } from "@/components/site/BeforeAfter";
import { GoogleIcon, ViberIcon, WhatsAppIcon } from "@/components/site/BrandIcons";
import { DentalIcon } from "@/components/site/DentalIcon";
import { HeroCta } from "@/components/site/HeroCta";
import { HoursList } from "@/components/site/HoursList";
import { JsonLd } from "@/components/site/JsonLd";
import { AmbulanceNote } from "@/components/site/AmbulanceNote";
import { KidsSection } from "@/components/site/KidsSection";
import { MapFacade } from "@/components/site/MapFacade";
import { NextSlotCard } from "@/components/site/NextSlot";
import { OrthoSection } from "@/components/site/OrthoSection";
import { PaymentStrip } from "@/components/site/Payment";
import { Photo } from "@/components/site/Photo";
import { DoctorPortrait, FaqList, SectionHeading, Stars } from "@/components/site/ui";
import { clinic, isPhoneOnly, mapsDirectionsUrl, mapsEmbedUrl, telLink, viberLink, waLink } from "@/content/clinic";
import { generalFaq } from "@/content/faq";
import { images } from "@/content/images";
import { results } from "@/content/results";
import { categories } from "@/content/services";
import { kidsReview } from "@/content/reviews";
import { teamContent, type TeamMember } from "@/content/team";
import { getNextAvailable } from "@/lib/availability";
import { fill, getDict } from "@/lib/dictionaries";
import { priceParts } from "@/lib/format";
import { featuredReview, getReviews } from "@/lib/google-reviews";
import { alternates, href, serviceCategoryHref, type Locale } from "@/lib/i18n";
import { faqJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { getActiveDoctors, getActiveServices, lowestPrice } from "@/lib/public-data";
import { doctorTitle } from "@/lib/site";

// Stranica se osvežava na 5 min; „prvi slobodan termin“ se pored toga uvek proverava u pregledaču (NextSlot).
export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);
  return { title: { absolute: t.meta.siteTitle }, description: t.meta.siteDescription, alternates: alternates(locale, "home") };
}

// „Principi“ u delu O nama: cena unapred, objašnjenje, ceo tim (redom kao t.trustStrip.items) i rad popodne
const TRUST_ICONS = [ReceiptText, HeartHandshake, Users, Clock];
// Činjenice u traci ispod velike fotografije (redom kao t.home.facts)
const FACT_ICONS = [CalendarCheck, Users, Clock];
// Male ikonice uz stavke u „3 laka koraka“ (redom kao t.home.steps.items[].points)
const STEP_ICONS = [
  [ListChecks, Tooth],
  [Search, UserRound],
  [CircleCheck, CalendarPlus],
];
// Oblasti kao oznake ispod naslova na vrhu (vode na stranice oblasti)
const HERO_CHIPS = ["decja", "ortodoncija", "protetika", "estetika"];

// Dve usluge koje početna ističe (svaka ima i svoju sekciju), pa su i prve među oblastima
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
 * → O nama (rečenica koja se boji na skrol + principi) → usluge → za najmlađe → aparatići → tim → 3 laka koraka → pre i posle
 * → cene i plaćanje → česta pitanja → kontakt i lokacija. Zakazivanje je u zaglavlju, na vrhu, u uslugama, u koracima, u kontaktu
 * i u traci na dnu ekrana na telefonu.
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
  const review = featuredReview(rv, locale);
  const words = { free: t.common.free, onRequest: t.common.onRequest, from: t.common.from };
  // Najčešće usluge sa cenom; hitne intervencije se dogovaraju samo telefonom (piše u delu „Kontakt“)
  const popular = svcs.filter((s) => s.popular && !isPhoneOnly(s.slug)).slice(0, 6);
  const faq = generalFaq[locale];
  const kidsFree = svcs.find((s) => s.slug === "prvi-pregled-deteta")?.priceType === "free";
  const orthoFree = svcs.find((s) => s.slug === "ortodontska-konsultacija")?.priceType === "free";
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
  const resultItems = results.length
    ? results.slice(0, 3).map((r) => ({
        key: r.key,
        title: r.title[locale],
        detail: r.detail?.[locale],
        href: serviceCategoryHref(locale, r.category),
        before: { src: r.before.src, alt: r.before.alt[locale] },
        after: { src: r.after.src, alt: r.after.alt[locale] },
      }))
    : preview
      ? t.results.previewItems.map((title) => ({ key: title, title, detail: undefined, href: undefined, before: undefined, after: undefined }))
      : [];

  const valueItems = [...t.trustStrip.items, t.home.valuesExtra];
  const ratingSummary = fill(t.home.ratingSummary, { count: countLabel(rv.count, t.heroReview.reviewWords, locale) });

  return (
    <>
      <JsonLd data={[websiteJsonLd(locale), faqJsonLd(faq)]} />

      {/* ——— VRH: velika fotografija preko cele širine, zaglavlje je providno preko nje ——— */}
      <section className="relative -mt-[68px] overflow-hidden rounded-b-[2rem] bg-brand-950 sm:rounded-b-[2.75rem]">
        <div className="absolute inset-0 lg:left-[34%]">
          <Photo
            src={images.familyThree.src}
            alt={images.familyThree.alt[locale]}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 66vw, 100vw"
            className="object-cover object-[50%_20%] lg:object-[0%_30%]"
          />
        </div>
        {/* Tamnoplavi preliv: na telefonu odozdo (tekst je dole), na računaru sleva (tekst je levo) */}
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-brand-950 via-brand-950/70 to-brand-950/10 lg:hidden" />
        <div aria-hidden="true" className="absolute inset-0 hidden bg-linear-to-r from-brand-950 from-[34%] via-brand-950/60 via-[50%] to-brand-950/0 to-[66%] lg:block" />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-brand-950/60 to-transparent" />

        <div className="container-page relative flex min-h-[41rem] flex-col justify-end pt-32 pb-28 sm:min-h-[46rem] sm:pb-32 lg:min-h-[min(54rem,100svh)] lg:justify-center lg:pt-40 lg:pb-44">
          <div className="max-w-[46rem] animate-fade-up">
            <h1 className="text-[2.35rem] leading-[1.05] font-semibold tracking-[-0.032em] text-white sm:text-[3.4rem] lg:text-[3.6rem] xl:text-[3.9rem]">
              {t.hero.titleA} <span className="block text-brand-300">{t.hero.titleB}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-white/80">{t.hero.subtitle}</p>
            {/* Besplatan prvi pregled je unapred izabran (na zakazivanju stoji „Promeni“ za drugu uslugu) */}
            <HeroCta className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
            {/* Ocena sa Google-a uz dugmad (na računaru je kartica desno dole) */}
            <a
              href={clinic.google.reviewsUrl}
              target="_blank"
              rel="noopener"
              data-track="reviews_click"
              className="mt-4 flex min-h-11 items-center justify-center gap-2 text-[15px] text-white/80 sm:justify-start lg:hidden"
            >
              <Star className="h-5 w-5 shrink-0 fill-amber-400 text-amber-400" />
              <span>
                <strong className="font-semibold text-white">{rating}</strong> · {ratingSummary}
              </span>
            </a>
            <nav aria-label={t.home.services} className="mt-8 hidden flex-wrap gap-2 sm:flex">
              {HERO_CHIPS.flatMap((key) => categories.find((c) => c.key === key) ?? []).map((cat) => (
                <Link
                  key={cat.key}
                  href={serviceCategoryHref(locale, cat.key)}
                  className="rounded-full border border-white/30 px-3.5 py-1.5 text-sm text-white/85 transition hover:border-white hover:bg-white hover:text-ink"
                >
                  {cat.title[locale]}
                </Link>
              ))}
            </nav>
          </div>

          {/* Ocena sa Google-a (vodi na sve recenzije) */}
          <a
            href={clinic.google.reviewsUrl}
            target="_blank"
            rel="noopener"
            data-track="reviews_click"
            className="group absolute right-4 bottom-36 hidden w-64 rounded-[1.75rem] bg-white p-5 shadow-lift transition hover:-translate-y-1 sm:right-6 lg:right-8 lg:block xl:bottom-40"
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
                  <span className="mt-0.5 hidden text-sm text-slate-500 sm:block">{f.text}</span>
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
            className="group col-span-3 flex items-center gap-4 bg-brand-700 px-5 py-4 text-white transition hover:bg-brand-800 sm:px-6 sm:py-5 lg:col-span-1"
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

      {/* ——— O NAMA: rečenica koja se boji dok se skroluje, pa principi rada ——— */}
      <section data-reveal="" className="pt-24 pb-24 md:pt-32 md:pb-32">
        <div className="container-page">
          <AboutIntro
            text={t.home.about.title}
            left={{ src: images.consultation.src, alt: images.consultation.alt[locale] }}
            right={{ src: images.kidDentist.src, alt: images.kidDentist.alt[locale] }}
          >
            <div className="mt-10 flex justify-center">
              <Link href={teamHref} className="btn btn-primary btn-lg">
                {t.home.about.cta} <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </AboutIntro>

          <div className="mt-24 grid gap-10 lg:mt-32 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16">
            <div className="lg:order-2">
              <h2 id="zasto-mi" className="h2">
                {t.trustStrip.title}
              </h2>
              <p className="lead mt-5">{t.trustStrip.text}</p>
              <Link href={`${bookHref}?usluga=prvi-pregled`} data-track="booking_cta_click" className="btn btn-primary btn-lg mt-8 w-full sm:w-auto">
                <CalendarCheck className="h-5 w-5" /> {t.trustStrip.cta}
              </Link>
            </div>
            <ul aria-labelledby="zasto-mi" className="grid gap-4 sm:grid-cols-2 lg:order-1">
              {valueItems.map((item, i) => {
                const Icon = TRUST_ICONS[i] ?? CircleCheck;
                return (
                  <li
                    key={item.title}
                    className="group flex items-start gap-4 rounded-[1.5rem] bg-sand-50 p-5 ring-1 ring-transparent transition duration-300 hover:bg-white hover:shadow-lift hover:ring-slate-900/5 sm:block sm:rounded-[1.75rem] sm:p-7"
                  >
                    <Icon className="ico-live h-9 w-9 shrink-0 text-brand-600 sm:h-10 sm:w-10" strokeWidth={1.25} />
                    <div className="sm:mt-7">
                      <h3 className="text-lg leading-snug font-semibold text-ink">{item.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600 sm:mt-2">{item.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ——— USLUGE: sedam oblasti i kartica za one koji nisu sigurni. Telefon: pločice u dve kolone (ikonica, naziv, cena) ——— */}
      <section data-reveal="" className="bg-sand-50 py-24 md:py-32">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="h2">
              {t.home.treatments.titleA} <span className="accent block">{t.home.treatments.titleB}</span>
            </h2>
            <p className="lead mt-5">{t.servicesSection.subtitle}</p>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {homeCategories.map((cat) => {
              const inCat = svcs.filter((s) => s.category === cat.key);
              const min = lowestPrice(inCat);
              const price = min !== null ? priceParts({ priceType: "from", priceFrom: min, priceTo: null }, locale, words) : null;
              // Oblasti sa besplatnim prvim dolaskom: sama cena „od 2.000 RSD“ bi demantovala „prvi pregled besplatan“
              const freeVisit = inCat.find((s) => s.priceType === "free");
              const freeLabel = freeVisit && (freeVisit.slug.startsWith("prvi-pregled") ? t.servicesSection.firstFree : t.servicesSection.consultFree);
              return (
                <li key={cat.key}>
                  <Link
                    href={serviceCategoryHref(locale, cat.key)}
                    className="group flex h-full flex-col items-center rounded-[1.5rem] bg-white px-3 pt-6 pb-5 text-center ring-1 ring-slate-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:rounded-[1.75rem] sm:px-6 sm:pt-8 sm:pb-6"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600 transition duration-300 group-hover:bg-brand-600 group-hover:text-white sm:h-20 sm:w-20">
                      <DentalIcon name={cat.icon} className="ico-live h-10 w-10 sm:h-12 sm:w-12" />
                    </span>
                    <h3 className="mt-4 leading-snug font-semibold text-ink sm:mt-6 sm:text-xl">{cat.title[locale]}</h3>
                    <p className="mt-2 hidden text-[15px] leading-relaxed text-slate-600 sm:block">{cat.short[locale]}</p>
                    <div className="mt-2 text-[13px] sm:mt-4 sm:text-sm">
                      {freeLabel && <p className="font-medium text-brand-700">{freeLabel}</p>}
                      {price && (
                        <p className={freeLabel ? "text-slate-600" : "font-medium text-brand-700"}>
                          {freeLabel ? fill(t.servicesSection.rest, { price: price.main.replaceAll(" ", "\u00a0") }) : price.main}
                          {price.eur && <span className="block text-xs font-normal text-slate-500">{price.eur}</span>}
                        </p>
                      )}
                    </div>
                    <span className="mt-auto hidden items-center gap-1.5 pt-5 text-sm font-medium text-ink transition group-hover:text-brand-700 sm:inline-flex">
                      {t.common.learnMore} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              );
            })}
            {/* Na telefonu u istoj mreži kao usluge (2 × 4), zato bez opisa i sa užim dugmetom */}
            <li>
              <div className="flex h-full flex-col rounded-[1.5rem] bg-brand-700 px-4 pt-6 pb-5 text-white sm:rounded-[1.75rem] sm:p-7">
                <Sparkles className="h-8 w-8 text-brand-200 sm:h-9 sm:w-9" strokeWidth={1.25} />
                <h3 className="mt-4 leading-snug font-semibold sm:mt-5 sm:text-xl">{t.home.treatments.notSure.title}</h3>
                <p className="mt-2 hidden text-[15px] leading-relaxed text-white/85 sm:block">{t.home.treatments.notSure.text}</p>
                <Link
                  href={`${bookHref}?usluga=prvi-pregled`}
                  data-track="booking_cta_click"
                  className="btn mt-auto w-full bg-white px-2 text-sm text-brand-700 hover:bg-brand-50 sm:mt-6 sm:w-auto sm:px-5 sm:text-[15px] lg:mt-auto"
                >
                  {t.home.treatments.notSure.cta} <ArrowRight className="hidden h-4 w-4 sm:block" />
                </Link>
              </div>
            </li>
          </ul>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={bookHref} className="btn btn-primary btn-lg">
              <CalendarCheck className="h-5 w-5" /> {t.home.treatments.book}
            </Link>
            <Link href={href(locale, "prices")} className="btn btn-outline btn-lg">
              {t.home.treatments.prices}
            </Link>
          </div>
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

      {/* ——— APARATIĆI: druga istaknuta usluga, sa cenama i besplatnom konsultacijom ——— */}
      <OrthoSection
        t={t}
        locale={locale}
        bookHref={bookHref}
        moreHref={serviceCategoryHref(locale, "ortodoncija")}
        services={svcs}
        free={orthoFree}
        doctor={doctorRef("ortodoncija") && { ...doctorRef("ortodoncija")!, review: { author: review.author, text: review.text } }}
      />

      {/* ——— TIM: pojedinačni portreti (bez fotografije: kartica u boji doktora) ——— */}
      <section className="py-24 md:py-32">
        <div className="container-page">
          <SectionHeading title={t.teamSection.title} subtitle={t.teamSection.subtitle} />
          <div className="no-scrollbar -mx-4 mt-12 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 pb-2 md:mx-auto md:scroll-px-0 md:grid md:max-w-5xl md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0 md:pb-0">
            {docs.map((d) => {
              const c = teamContent(d.slug);
              return (
                <Link key={d.id} href={`${teamHref}#${d.slug}`} className="group flex w-[78%] shrink-0 snap-start flex-col sm:w-[45%] md:w-auto">
                  <DoctorPortrait
                    name={d.name}
                    photo={c?.photo?.src}
                    alt={c?.photo?.alt[locale]}
                    sizes="(min-width: 768px) 30vw, 78vw"
                    note={preview ? photoSoon : undefined}
                  />
                  <h3 className="mt-6 text-xl font-semibold text-ink transition group-hover:text-brand-700">{doctorTitle(d.name, locale)}</h3>
                  <p className="mt-1 text-sm font-medium text-brand-700">{c?.role[locale]}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{c?.short[locale]}</p>
                </Link>
              );
            })}
          </div>
          <div className="mt-12 text-center">
            <Link href={teamHref} className="btn btn-outline">
              {t.teamSection.cta} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ——— 3 LAKA KORAKA do termina; koraci se pale redom kada sekcija uđe u ekran ——— */}
      <section data-reveal="" className="bg-sand-50 py-24 md:py-32">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="h2">
              {t.home.steps.titleA} <span className="accent block">{t.home.steps.titleB}</span>
            </h2>
            <p className="lead mt-5">{t.home.steps.subtitle}</p>
          </div>
          <ol className="relative mt-14 grid gap-4 md:grid-cols-3 md:gap-5">
            {t.home.steps.items.map((step, i) => (
              <li key={step.title} className="step flex flex-col rounded-[1.75rem] bg-white p-7 ring-1 ring-slate-900/5 sm:p-8" style={{ ["--i" as string]: i }}>
                <span className="step-num text-5xl leading-none font-medium tracking-tight text-brand-300 tabular-nums" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-6 text-xl font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{step.text}</p>
                <ul className="mt-6 grid gap-3">
                  {step.points.map((point, j) => {
                    const Icon = STEP_ICONS[i]?.[j] ?? CircleCheck;
                    return (
                      <li key={point} className="flex items-center gap-3 text-[15px] text-ink">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                          <Icon className="h-5 w-5" />
                        </span>
                        {point}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex justify-center">
            <Link href={bookHref} data-track="booking_cta_click" className="btn btn-primary btn-lg">
              <CalendarCheck className="h-5 w-5" /> {t.home.steps.cta}
            </Link>
          </div>
        </div>
      </section>

      {/* ——— PRE I POSLE (na javnom sajtu tek kada stignu fotografije) ——— */}
      {resultItems.length > 0 && (
        <section className="py-24 md:py-32">
          <div className="container-page">
            <SectionHeading title={t.results.title} subtitle={t.results.subtitle} />
            {results.length === 0 && (
              <p className="mx-auto mt-6 max-w-2xl rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-500">
                {t.results.previewNote}
              </p>
            )}
            <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
              {resultItems.map((item) => (
                <figure key={item.key}>
                  <BeforeAfter before={item.before} after={item.after} labels={{ before: t.results.before, after: t.results.after }} ariaLabel={t.results.drag} />
                  <figcaption className="mt-4 flex items-start justify-between gap-3">
                    <span>
                      <span className="block font-bold text-ink">{item.title}</span>
                      {item.detail && <span className="mt-0.5 block text-sm text-slate-500">{item.detail}</span>}
                    </span>
                    {item.href && (
                      <Link href={item.href} aria-label={item.title} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-brand-700 shadow-soft hover:bg-brand-600 hover:text-white">
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ——— CENE + PLAĆANJE NA RATE (kao sporedni element) ——— */}
      <section className="py-24 md:py-32">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:grid-rows-[auto_1fr] lg:gap-x-16">
          <div className="lg:col-start-1 lg:row-start-1">
            <SectionHeading title={t.pricesSection.title} subtitle={t.pricesSection.subtitle} align="left" />
          </div>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <ul className="divide-y divide-slate-100 overflow-hidden rounded-[1.75rem] bg-sand-50 ring-1 ring-slate-900/5">
              {popular.map((s) => {
                const p = priceParts(s, locale, words);
                return (
                  <li key={s.id} className="flex items-center justify-between gap-4 px-5 py-4 max-[360px]:gap-3 max-[360px]:px-4 sm:px-6">
                    <span>
                      <span className="block font-medium text-ink">{locale === "sr" ? s.nameSr : s.nameEn}</span>
                      <span className="block text-sm text-slate-500">
                        {s.durationMin} {t.common.min}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className={`block font-semibold whitespace-nowrap tabular-nums ${s.priceType === "free" ? "text-brand-600" : "text-ink"}`}>{p.main}</span>
                      {p.eur && <span className="block text-xs text-slate-500">{p.eur}</span>}
                      {s.priceType === "free" && (
                        <Link
                          href={`${bookHref}?usluga=${s.slug}`}
                          aria-label={`${t.pricesSection.bookFree}: ${locale === "sr" ? s.nameSr : s.nameEn}`}
                          className="relative inline-flex items-center gap-1 text-sm font-medium text-brand-700 after:absolute after:-inset-x-3 after:-inset-y-3 hover:underline"
                        >
                          {t.pricesSection.bookFree} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
            <Link href={href(locale, "prices")} className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-medium text-brand-700 hover:text-brand-800">
              {t.pricesSection.cta} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <PaymentStrip t={t} className="lg:col-start-1 lg:row-start-2 lg:self-start" />
        </div>
      </section>

      {/* ——— ČESTA PITANJA ——— */}
      <section className="bg-sand-50 py-24 md:py-32">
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

      {/* ——— KONTAKT I LOKACIJA (sa hitnim slučajevima) ——— */}
      <section data-reveal="" className="py-24 md:py-32">
        <div className="container-page">
          <SectionHeading title={t.location.title} subtitle={fill(t.location.subtitle, { nearby: clinic.nearby[locale] })} />
          {/* Prvo adresa i radno vreme, pa mapa (na telefonu je mapa inače bila ispred adrese) */}
          <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
            <div className="card flex flex-col p-6 sm:p-8">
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
              <div className="mt-3">
                <HoursList locale={locale} closedLabel={t.common.closed} status />
              </div>

              <div className="mt-7 flex gap-3 rounded-2xl bg-coral-50 p-4">
                <Siren className="mt-0.5 h-5 w-5 shrink-0 text-coral-600" />
                <div className="text-sm leading-relaxed text-slate-700">
                  <p>
                    <strong className="text-ink">{t.emergency.title}</strong> {t.emergency.text}
                  </p>
                  <AmbulanceNote text={t.emergency.danger} className="mt-2" />
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <Link href={bookHref} className="btn btn-primary flex-1">
                  <CalendarCheck className="h-4 w-4" /> {t.nav.book}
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
            <MapFacade embedUrl={mapsEmbedUrl} title={clinic.mapsQuery} buttonLabel={t.common.showMap} note={t.common.mapNote} />
          </div>
        </div>
      </section>
    </>
  );
}
