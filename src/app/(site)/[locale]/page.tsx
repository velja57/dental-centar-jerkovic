import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarClock,
  CircleCheck,
  Clock,
  HeartHandshake,
  MapPin,
  Phone,
  ReceiptText,
  Siren,
  Star,
  Users,
} from "lucide-react";
import { BeforeAfter } from "@/components/site/BeforeAfter";
import { GoogleIcon, ViberIcon, WhatsAppIcon } from "@/components/site/BrandIcons";
import { DentalIcon } from "@/components/site/DentalIcon";
import { HeroCta } from "@/components/site/HeroCta";
import { HeroVideo } from "@/components/site/HeroVideo";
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
import { heroVideo, images } from "@/content/images";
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

// Poziv na besplatan pregled sa tri razloga: cena unapred, objašnjenje, ceo tim (redom kao t.trustStrip.items)
const TRUST_ICONS = [ReceiptText, HeartHandshake, Users];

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
 * Redosled početne: ko smo i zakazivanje (hero sa recenzijom) → usluge i poziv na besplatan pregled → za najmlađe → aparatići → tim
 * → cene i plaćanje → česta pitanja → kontakt i lokacija. Svaka sekcija ima jednu namenu; zakazivanje je u zaglavlju, u hero delu, uz istaknute usluge, u kontaktu i
 * u traci na dnu ekrana na telefonu, a ostale sekcije vode dalje na detaljne stranice.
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
      ? { name: d.name, title: doctorTitle(d.name, locale), role: c.role[locale].toLowerCase(), color: d.color, photo: c.photo?.src, href: `${teamHref}#${d.slug}` }
      : undefined;
  };
  const kidsDoc = doctorRef("pedijatrija");
  const reviewSummary = fill(t.heroReview.summary, { count: countLabel(rv.count, t.heroReview.reviewWords, locale) });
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

  return (
    <>
      <JsonLd data={[websiteJsonLd(locale), faqJsonLd(faq)]} />
      {/* ——— HERO ——— */}
      <section className="relative overflow-hidden bg-linear-to-b from-brand-50 via-white to-white">
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 -right-40 h-[36rem] w-[36rem] rounded-full bg-brand-100/60 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute top-1/2 -left-40 h-80 w-80 rounded-full bg-coral-100/50 blur-3xl" />
        <div className="container-page relative grid items-center gap-12 pt-10 pb-20 md:pt-16 lg:grid-cols-[1.2fr_1fr] lg:gap-14 lg:pb-28">
          <div className="animate-fade-up">
            {/* Veličine su birane da se fraze ne lome: „bez straha i čekanja“ ostaje u jednom redu */}
            <h1 className="text-[length:clamp(2rem,9.8vw,2.375rem)] leading-[1.06] font-extrabold tracking-tight text-balance text-ink sm:text-[3.25rem] md:text-6xl lg:text-[2.75rem] xl:text-[3.25rem]">
              {t.hero.titleA} <span className="block text-brand-600">{t.hero.titleB}</span>
            </h1>
            <p className="lead mt-6 max-w-xl">{t.hero.subtitle}</p>
            {/* Besplatan prvi pregled je unapred izabran (na zakazivanju stoji „Promeni“ za drugu uslugu) */}
            <HeroCta className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href={`${bookHref}?usluga=prvi-pregled`} className="btn btn-primary btn-lg lg:max-xl:px-4">
                <CalendarCheck className="h-5 w-5" /> {t.hero.bookCta}
              </Link>
              <a href={telLink} className="btn btn-outline btn-lg lg:max-xl:px-4">
                <Phone className="h-5 w-5" />
                <span>
                  <span className="lg:sr-only">{t.hero.callCta}</span> {clinic.phoneDisplay}
                </span>
              </a>
            </HeroCta>
            {/* Na telefonu i tabletu je recenzija tek ispod fotografije, pa ocena stoji i odmah uz dugmad */}
            <a
              href={clinic.google.reviewsUrl}
              target="_blank"
              rel="noopener"
              data-track="reviews_click"
              className="mt-3 flex min-h-11 items-center justify-center gap-2 text-[15px] text-slate-600 sm:justify-start lg:hidden"
            >
              <Star className="h-5 w-5 shrink-0 fill-amber-400 text-amber-400" />
              <span>
                <strong className="font-extrabold text-ink">{rating}</strong> {reviewSummary}
              </span>
            </a>
            <ul className="mt-5 grid lg:mt-9 max-w-lg grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {t.hero.trust.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-[15px] font-semibold text-slate-700">
                  <CircleCheck className="h-5 w-5 shrink-0 text-brand-500" /> {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-brand-100 shadow-lift">
              {heroVideo ? (
                <HeroVideo src={heroVideo.src} poster={heroVideo.poster} label={images.hero.alt[locale]} />
              ) : (
                <Photo
                  src={images.hero.src}
                  alt={images.hero.alt[locale]}
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 42vw, (min-width: 640px) 28rem, 92vw"
                  className="object-cover"
                />
              )}
            </div>
            {/* Prvi slobodan termin: sa poznatim terminom kartica vodi pravo na unos podataka za taj termin */}
            <NextSlotCard
              initial={next}
              locale={locale}
              fallback={t.hero.seeSlots}
              leadMinutes={clinic.booking.minLeadMinutes}
              bookHref={bookHref}
              service="prvi-pregled"
              className="absolute -top-5 right-3 flex max-w-[calc(100%-1.5rem)] items-center gap-3 rounded-2xl bg-white py-3 pr-4 pl-3 shadow-lift transition hover:-translate-y-0.5 sm:-right-5"
              icon={
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-coral-50 text-coral-600">
                  <CalendarClock className="h-5 w-5" />
                </span>
              }
              label={t.hero.nextSlotLabel}
              note={t.hero.nextSlotService}
            />
            {/* Prava Google recenzija (originalni tekst, sa imenom autora) i ukupna ocena; vodi na sve recenzije */}
            <a
              href={clinic.google.reviewsUrl}
              target="_blank"
              rel="noopener"
              data-track="reviews_click"
              className="relative z-10 mx-3 -mt-16 block rounded-3xl bg-white p-5 shadow-lift ring-1 ring-slate-900/5 transition hover:-translate-y-0.5 sm:absolute sm:-bottom-8 sm:-left-6 sm:mx-0 sm:mt-0 sm:w-[18.75rem] sm:rounded-2xl sm:p-4"
            >
              <span className="flex items-center justify-between gap-3">
                <Stars rating={review.rating} className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <GoogleIcon className="h-4 w-4" /> {t.heroReview.source}
                  <ArrowUpRight className="h-4 w-4 text-slate-400 lg:hidden" />
                </span>
              </span>
              <blockquote className="mt-3 line-clamp-5 text-[15px] leading-relaxed font-medium text-ink sm:mt-2 sm:text-sm sm:leading-normal">
                {t.heroReview.quote[0]}
                {review.text}
                {t.heroReview.quote[1]}
              </blockquote>
              <span className="mt-2 block text-sm font-semibold text-slate-500 sm:mt-1.5 sm:text-[13px]">
                {review.author}
                {review.about && <span className="font-normal">, {review.about}</span>}
              </span>
              {/* Ukupna ocena: ispod lg već stoji uz dugmad na vrhu, pa se ovde ne ponavlja */}
              <span className="mt-3 hidden items-center justify-between gap-3 border-t border-slate-100 pt-2.5 text-[13px] text-slate-600 lg:flex">
                <span>
                  <strong className="font-extrabold text-ink">{rating}/5</strong> {reviewSummary}
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
              </span>
              <span className="sr-only">{t.heroReview.allReviews}</span>
            </a>
          </div>
        </div>
      </section>

      {/* ——— USLUGE: sedam oblasti + kratko „zašto mi“. Telefon: pločice u dve kolone (ikonica, naziv, cena) ——— */}
      <section className="bg-sand-50 py-20 md:py-28">
        <div className="container-page">
          <SectionHeading title={t.servicesSection.title} subtitle={t.servicesSection.subtitle} />
          <div className="mt-10 flex flex-wrap justify-center gap-3 sm:mt-12 sm:gap-4">
            {homeCategories.map((cat) => {
              const inCat = svcs.filter((s) => s.category === cat.key);
              const min = lowestPrice(inCat);
              const price = min !== null ? priceParts({ priceType: "from", priceFrom: min, priceTo: null }, locale, words) : null;
              // Oblasti sa besplatnim prvim dolaskom: sama cena „od 2.000 RSD“ bi demantovala „prvi pregled besplatan“
              const freeVisit = inCat.find((s) => s.priceType === "free");
              const freeLabel = freeVisit && (freeVisit.slug.startsWith("prvi-pregled") ? t.servicesSection.firstFree : t.servicesSection.consultFree);
              return (
                <Link
                  key={cat.key}
                  href={serviceCategoryHref(locale, cat.key)}
                  className="group flex w-[calc((100%-0.75rem)/2)] flex-col rounded-3xl border border-sand-200 bg-white px-3 py-4 transition last:w-full last:flex-row last:items-center last:justify-between hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-soft sm:w-[calc((100%-1rem)/2)] sm:p-6 sm:last:w-[calc((100%-1rem)/2)] sm:last:flex-col sm:last:items-stretch sm:last:justify-start lg:w-[calc((100%-3rem)/4)] lg:p-5 lg:last:w-[calc((100%-3rem)/4)] xl:p-6"
                >
                  <div className="flex flex-col gap-2 group-last:flex-row group-last:gap-3 group-last:items-center sm:flex-row sm:items-center sm:gap-3.5 lg:gap-3 xl:gap-3.5">
                    <span className="shrink-0 text-brand-600 transition sm:flex sm:h-12 sm:w-12 sm:items-center sm:justify-center sm:rounded-2xl sm:bg-brand-50 sm:text-brand-700 sm:group-hover:bg-brand-600 sm:group-hover:text-white lg:h-10 lg:w-10 xl:h-12 xl:w-12">
                      <DentalIcon name={cat.icon} className="h-7 w-7 lg:h-6 lg:w-6 xl:h-7 xl:w-7" />
                    </span>
                    <h3 className="min-w-0 leading-snug font-bold text-ink sm:text-lg">{cat.title[locale]}</h3>
                  </div>
                  <div className="mt-1 text-[13px] group-last:mt-0 sm:mt-3.5 sm:text-sm sm:group-last:mt-3.5">
                    {freeLabel && <p className="font-bold text-brand-700">{freeLabel}</p>}
                    {price && (
                      <p className={freeLabel ? "text-slate-600" : "font-bold text-brand-700"}>
                        {freeLabel ? fill(t.servicesSection.rest, { price: price.main.replaceAll(" ", " ") }) : price.main}
                        {price.eur && <span className="block text-xs font-normal text-slate-500">{price.eur}</span>}
                      </p>
                    )}
                  </div>
                  <span className="mt-2 hidden flex-1 text-sm leading-relaxed text-slate-600 sm:block">{cat.short[locale]}</span>
                  <span className="mt-5 hidden border-t border-slate-100 pt-4 sm:flex">
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-ink transition group-hover:text-brand-700">
                      {t.common.learnMore} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Razlog da dođu: prvi korak je besplatan i bez obaveze */}
          <section
            aria-labelledby="zasto-mi"
            className="mt-10 grid gap-8 rounded-[2rem] bg-brand-900 p-6 text-white sm:p-10 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-14 lg:p-12"
          >
            <div>
              <h2 id="zasto-mi" className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                {t.trustStrip.title}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-brand-100">{t.trustStrip.text}</p>
              <Link href={`${bookHref}?usluga=prvi-pregled`} className="btn btn-primary btn-lg mt-7 w-full px-4 text-center whitespace-normal shadow-none sm:w-auto sm:px-6 sm:whitespace-nowrap">
                <CalendarCheck className="h-5 w-5" /> {t.trustStrip.cta}
              </Link>
            </div>
            <ul className="grid gap-6">
              {t.trustStrip.items.map((item, i) => {
                const Icon = TRUST_ICONS[i] ?? CircleCheck;
                return (
                  <li key={item.title} className="flex gap-4">
                    <Icon className="mt-0.5 h-6 w-6 shrink-0 text-brand-300" />
                    <div>
                      <h3 className="text-lg leading-snug font-bold">{item.title}</h3>
                      <p className="mt-1 text-[15px] leading-relaxed text-brand-100">{item.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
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
        doctor={doctorRef("ortodoncija")}
      />

      {/* ——— TIM: pojedinačni portreti (bez fotografije: kartica u boji doktora) ——— */}
      <section className="bg-brand-50/60 py-20 md:py-28">
        <div className="container-page">
          <SectionHeading title={t.teamSection.title} subtitle={t.teamSection.subtitle} />
          <div className="no-scrollbar -mx-4 mt-12 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 pb-2 md:mx-auto md:scroll-px-0 md:grid md:max-w-5xl md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0 md:pb-0">
            {docs.map((d) => {
              const c = teamContent(d.slug);
              return (
                <Link key={d.id} href={`${teamHref}#${d.slug}`} className="group flex w-[78%] shrink-0 snap-start flex-col sm:w-[45%] md:w-auto">
                  <DoctorPortrait
                    name={d.name}
                    color={d.color}
                    photo={c?.photo?.src}
                    alt={c?.photo?.alt[locale]}
                    sizes="(min-width: 768px) 30vw, 78vw"
                    note={preview ? photoSoon : undefined}
                  />
                  <h3 className="mt-6 text-xl font-bold text-ink transition group-hover:text-brand-700">{doctorTitle(d.name, locale)}</h3>
                  <p className="mt-1 text-sm font-bold text-brand-700">{c?.role[locale]}</p>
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

      {/* ——— PRE I POSLE (na javnom sajtu tek kada stignu fotografije) ——— */}
      {resultItems.length > 0 && (
        <section className="py-20 md:py-28">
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
      <section className="bg-sand-50 py-20 md:py-28">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:grid-rows-[auto_1fr] lg:gap-x-16">
          <div className="lg:col-start-1 lg:row-start-1">
            <SectionHeading title={t.pricesSection.title} subtitle={t.pricesSection.subtitle} align="left" />
          </div>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <ul className="divide-y divide-sand-200 overflow-hidden rounded-3xl border border-sand-200 bg-white">
              {popular.map((s) => {
                const p = priceParts(s, locale, words);
                return (
                  <li key={s.id} className="flex items-center justify-between gap-4 px-5 py-4 max-[360px]:gap-3 max-[360px]:px-4 sm:px-6">
                    <span>
                      <span className="block font-semibold text-ink">{locale === "sr" ? s.nameSr : s.nameEn}</span>
                      <span className="block text-sm text-slate-500">
                        {s.durationMin} {t.common.min}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className={`block font-bold whitespace-nowrap ${s.priceType === "free" ? "text-brand-600" : "text-ink"}`}>{p.main}</span>
                      {p.eur && <span className="block text-xs text-slate-500">{p.eur}</span>}
                      {s.priceType === "free" && (
                        <Link
                          href={`${bookHref}?usluga=${s.slug}`}
                          aria-label={`${t.pricesSection.bookFree}: ${locale === "sr" ? s.nameSr : s.nameEn}`}
                          className="relative inline-flex items-center gap-1 text-sm font-bold text-coral-700 after:absolute after:-inset-x-3 after:-inset-y-3 hover:underline"
                        >
                          {t.pricesSection.bookFree} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
            <Link href={href(locale, "prices")} className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-bold text-brand-700 hover:text-brand-800">
              {t.pricesSection.cta} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <PaymentStrip t={t} className="lg:col-start-1 lg:row-start-2 lg:self-start" />
        </div>
      </section>

      {/* ——— ČESTA PITANJA ——— */}
      <section className="bg-brand-50/60 py-20 md:py-28">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading title={t.faqSection.title} align="left" />
            <p className="lead mt-4">
              {t.faqSection.more.lead}{" "}
              <a href={telLink} className="font-bold text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-600">
                {t.faqSection.more.call}
              </a>{" "}
              {t.faqSection.more.or}{" "}
              <a href={waLink(t.wa.greeting)} target="_blank" rel="noopener" className="font-bold text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-600">
                {t.faqSection.more.write}
              </a>
              {t.faqSection.more.tail}
            </p>
          </div>
          <FaqList items={faq} />
        </div>
      </section>

      {/* ——— KONTAKT I LOKACIJA (sa hitnim slučajevima) ——— */}
      <section className="py-20 md:py-28">
        <div className="container-page">
          <SectionHeading title={t.location.title} subtitle={fill(t.location.subtitle, { nearby: clinic.nearby[locale] })} />
          {/* Prvo adresa i radno vreme, pa mapa (na telefonu je mapa inače bila ispred adrese) */}
          <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
            <div className="card flex flex-col p-6 sm:p-8">
              <h3 className="flex items-center gap-2 text-lg font-bold text-ink">
                <MapPin className="h-5 w-5 text-brand-600" /> {t.common.address}
              </h3>
              <p className="mt-2 text-[15px] text-slate-700">
                {clinic.address.street}, {clinic.address.postalCode} {clinic.address.city}, {clinic.address.region}
              </p>
              <div className="mt-1 flex flex-wrap gap-x-5">
                <a href={mapsDirectionsUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-800">
                  {t.common.openInMaps} <ArrowUpRight className="h-4 w-4" />
                </a>
                <Link href={href(locale, "directions")} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-800">
                  {t.location.directionsPage} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <h3 className="mt-5 flex items-center gap-2 text-lg font-bold text-ink">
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
                  <a href={waLink(t.wa.abroad)} target="_blank" rel="noopener" className="font-bold text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-600">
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
