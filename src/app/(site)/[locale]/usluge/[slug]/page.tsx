import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarCheck, Phone } from "@/components/site/icons";
import { JsonLd } from "@/components/site/JsonLd";
import { KidsSection } from "@/components/site/KidsSection";
import { Photo } from "@/components/site/Photo";
import { DoctorAvatar, FaqList, Breadcrumbs } from "@/components/site/ui";
import { categorySlugs } from "@/content/category-slugs";
import { QuickSlots } from "@/components/site/QuickSlots";
import { clinic, isPhoneOnly, telLink } from "@/content/clinic";
import { categoryBySlug, categorySlug } from "@/content/services";
import { teamContent } from "@/content/team";
import { parseSlugs } from "@/lib/availability";
import { getDict } from "@/lib/dictionaries";
import { priceParts } from "@/lib/format";
import { alternates, href, type Locale } from "@/lib/i18n";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/jsonld";
import { getActiveDoctors, getActiveServices } from "@/lib/public-data";
import { approvedTreatments } from "@/lib/approvals";
import { doctorTitle } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  const locale = params.locale as Locale;
  return categorySlugs.map((c) => ({ slug: c[locale] }));
}

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const cat = categoryBySlug(slug, locale);
  if (!cat) return {};
  return {
    title: cat.seoTitle[locale],
    description: cat.seo[locale],
    alternates: alternates(locale, "services", { sr: [categorySlug(cat.key, "sr")], en: [categorySlug(cat.key, "en")] }),
  };
}

/*
 * Stranica oblasti: vrh (uvod, ko radi, zakazivanje) → cene i postupak → (dečja: „Prvi zubar“) → česta pitanja.
 * Ostale oblasti su u podnožju, a adresa i radno vreme na stranici Kontakt, pa se ovde ne ponavljaju.
 */
export default async function CategoryPage({ params }: Props) {
  const { locale: l, slug } = await params;
  const locale = l as Locale;
  const cat = categoryBySlug(slug, locale);
  if (!cat) notFound();
  const t = getDict(locale);
  const [allServices, docs, approved] = await Promise.all([getActiveServices(), getActiveDoctors(), approvedTreatments()]);
  // Detaljne stranice tretmana iz ove oblasti (samo one koje je stomatolog odobrio)
  const guides = approved.filter((g) => g.category === cat.key);
  const svcs = allServices.filter((s) => s.category === cat.key);
  // Doktori koji rade usluge iz ove oblasti (dodela se menja u admin panelu → Usluge i cene)
  const doctorSlugs = new Set(svcs.flatMap((s) => parseSlugs(s.doctorSlugs)));
  const catDoctors = docs.filter((d) => doctorSlugs.has(d.slug));
  const words = { free: t.common.free, onRequest: t.common.onRequest, from: t.common.from };
  const bookHref = href(locale, "booking");
  const servicesHref = href(locale, "services");
  const teamHref = href(locale, "team");
  const homeLabel = locale === "sr" ? "Početna" : "Home";
  // Usluga za brzo zakazivanje u ovoj oblasti: najčešće zakazivana koja se potvrđuje odmah (ne „na upit“ ni samo telefonom)
  const bookable = svcs.filter((s) => s.bookingMode === "instant" && !isPhoneOnly(s.slug));
  const quick = bookable.find((s) => s.popular) ?? bookable[0] ?? null;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, [{ name: t.servicesPage.title, path: servicesHref }, { name: cat.title[locale] }]),
          faqJsonLd(cat.faq[locale]),
        ]}
      />
      {/* Na telefonu svaka sekcija ima 32 px gore i 32 px dole (py-8), kao na celom sajtu. */}
      <section className="bg-linear-to-b from-brand-50 to-white">
        <div className="container-page grid items-center gap-8 py-8 md:py-16 lg:grid-cols-2 lg:gap-10">
          <div>
            <Breadcrumbs
              label={t.common.breadcrumb}
              items={[{ label: homeLabel, href: href(locale, "home") }, { label: t.servicesPage.title, href: servicesHref }, { label: cat.title[locale] }]}
            />
            <h1 className="mt-5 text-4xl font-semibold tracking-[-0.025em] text-balance text-ink sm:text-5xl">{cat.h1[locale]}</h1>
            <p className="lead mt-4">{cat.intro[locale]}</p>
            {catDoctors.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
                {catDoctors.map((d) => (
                  <li key={d.id}>
                    <Link href={`${teamHref}#${d.slug}`} className="group flex items-center gap-2.5">
                      <DoctorAvatar name={d.name} size="sm" photo={teamContent(d.slug)?.photo?.src} />
                      <span className="text-sm leading-snug">
                        <span className="block font-semibold text-ink group-hover:text-brand-700">{doctorTitle(d.name, locale)}</span>
                        <span className="block text-slate-600">{teamContent(d.slug)?.role[locale]}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href={`${bookHref}?kategorija=${cat.key}`} className="btn btn-primary btn-lg">
                <CalendarCheck className="h-5 w-5" /> {t.servicesPage.bookCategory}
              </Link>
              <a href={telLink} className="btn btn-outline btn-lg">
                <Phone className="h-5 w-5" /> {clinic.phoneDisplay}
              </a>
            </div>
            {quick && (
              <div className="mt-6 max-w-xl">
                <QuickSlots
                  service={quick.slug}
                  serviceName={locale === "sr" ? quick.nameSr : quick.nameEn}
                  bookHref={bookHref}
                  locale={locale}
                  labels={{ title: t.common.nextSlots, all: t.common.allSlots }}
                />
              </div>
            )}
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[2rem] bg-brand-50 shadow-lift sm:aspect-[4/3]">
            <Photo
              src={cat.image.src}
              alt={cat.image.alt[locale]}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {guides.length > 0 && (
        <section className="py-8 md:pt-14 md:pb-0">
          <div className="container-page">
            <h2 className="text-2xl font-semibold text-ink">{locale === "sr" ? "Detaljno o tretmanima" : "Treatment guides"}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((g) => (
                <Link
                  key={g.key}
                  href={href(locale, "services", categorySlug(cat.key, locale), g.slug[locale])}
                  className="card group flex items-center justify-between gap-3 p-5 transition hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span>
                    <span className="block font-semibold text-ink group-hover:text-brand-700">{g.h1[locale]}</span>
                    <span className="mt-1 block text-sm text-slate-500">{locale === "sr" ? "Postupak, trajanje, cena i česta pitanja" : "Procedure, timing, price and FAQs"}</span>
                  </span>
                  <ArrowRight className="h-5 w-5 shrink-0 text-brand-600" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ——— Cene (levo) i postupak (desno), u jednoj sekciji ——— */}
      <section className="py-8 md:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
          <div>
            <h2 className="text-2xl font-semibold text-ink">{t.servicesPage.priceList}</h2>
            <ul className="mt-5 divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200 bg-white">
              {svcs.map((s) => {
                const p = priceParts(s, locale, words);
                return (
                  <li key={s.id} className="flex items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6">
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <p className="font-medium text-ink">{locale === "sr" ? s.nameSr : s.nameEn}</p>
                      <p className="sm:text-right">
                        <span className={`font-bold whitespace-nowrap ${s.priceType === "free" ? "text-brand-600" : "text-ink"}`}>
                          {p.main}
                          {p.unit && <span className="font-medium text-slate-500"> {p.unit}</span>}
                        </span>
                        {p.eur && <span className="ml-2 text-xs whitespace-nowrap text-slate-500 sm:ml-0 sm:block">{p.eur}</span>}
                      </p>
                    </div>
                    {isPhoneOnly(s.slug) ? (
                      <a href={telLink} className="btn btn-outline btn-sm min-w-24 shrink-0 justify-center">
                        {t.nav.call}
                      </a>
                    ) : (
                      <Link href={`${bookHref}?usluga=${s.slug}`} className="btn btn-outline btn-sm min-w-24 shrink-0 justify-center">
                        {t.servicesPage.book}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-sm text-pretty text-slate-500">
              {t.servicesPage.priceNote} {t.payment}
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-ink">{t.servicesPage.processTitle}</h2>
            <ol className="mt-5 grid gap-5">
              {cat.steps[locale].map((step, i) => (
                <li key={step.t} className="flex gap-4">
                  <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-ink">{step.t}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-slate-600">{step.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {cat.key === "decja" && (
        <KidsSection t={t} locale={locale} bookHref={bookHref} free={svcs.find((s) => s.slug === "prvi-pregled-deteta")?.priceType === "free"} />
      )}

      {/* Posle peščane sekcije za decu pitanja su na beloj, na ostalim oblastima obrnuto */}
      <section className={`py-8 md:py-20 ${cat.key === "decja" ? "" : "bg-sand-50"}`}>
        <div className="container-page grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
          <h2 className="h2">{t.servicesPage.faqTitle}</h2>
          <FaqList items={cat.faq[locale]} />
        </div>
      </section>
    </>
  );
}
