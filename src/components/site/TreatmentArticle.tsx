import Link from "next/link";
import { CalendarCheck, Clock, Phone, ShieldCheck } from "lucide-react";
import { QuickSlots } from "@/components/site/QuickSlots";
import { Check, DoctorAvatar, FaqList } from "@/components/site/ui";
import { clinic, telLink } from "@/content/clinic";
import { categorySlug, getCategory } from "@/content/services";
import { teamContent } from "@/content/team";
import type { Treatment } from "@/content/treatments";
import type { Service } from "@/db/schema";
import { parseSlugs } from "@/lib/availability";
import { getDict } from "@/lib/dictionaries";
import { priceParts } from "@/lib/format";
import { href, type Locale } from "@/lib/i18n";
import type { PublicDoctor } from "@/lib/public-data";
import { doctorTitle } from "@/lib/site";
import { fmtDateLong, stampToClinic } from "@/lib/time";

const L = {
  sr: {
    who: "Kome je namenjeno",
    steps: "Kako izgleda postupak",
    duration: "Koliko traje",
    after: "Posle tretmana",
    prices: "Cene",
    pricesNote: "Okvirne cene. Tačan iznos za vaš slučaj dobijate u planu terapije posle pregleda.",
    faq: "Česta pitanja",
    doctors: "Ko radi ovaj tretman",
    book: "Zakaži",
    reviewed: "Stručno pregledao",
    disclaimer: "Informacije na ovoj stranici su opšte prirode i ne zamenjuju pregled kod stomatologa.",
    more: "Sve usluge iz oblasti",
  },
  en: {
    who: "Who it's for",
    steps: "What the procedure involves",
    duration: "How long it takes",
    after: "Aftercare",
    prices: "Prices",
    pricesNote: "Guide prices. You receive the exact amount for your case in a treatment plan after the examination.",
    faq: "Frequently asked questions",
    doctors: "Who provides this treatment",
    book: "Book",
    reviewed: "Medically reviewed by",
    disclaimer: "The information on this page is general and does not replace an examination by a dentist.",
    more: "All services in",
  },
};

/** Stranica tretmana (javna stranica i pregled za odobrenje u adminu koriste isti prikaz). */
export function TreatmentArticle({
  t,
  locale,
  services,
  doctors,
  reviewed,
}: {
  t: Treatment;
  locale: Locale;
  services: Service[];
  doctors: PublicDoctor[];
  reviewed: { doctorName: string; at: string } | null;
}) {
  const d = getDict(locale);
  const l = L[locale];
  const cat = getCategory(t.category)!;
  const bookHref = href(locale, "booking");
  const words = { free: d.common.free, onRequest: d.common.onRequest, from: d.common.from };
  const priced = t.services.map((slug) => services.find((s) => s.slug === slug)).filter((s): s is Service => !!s);
  const book = services.find((s) => s.slug === t.bookService);
  const docSlugs = new Set(priced.flatMap((s) => parseSlugs(s.doctorSlugs)));
  const docs = doctors.filter((x) => docSlugs.has(x.slug));
  const reviewedAt = reviewed ? (stampToClinic(reviewed.at)?.date ?? null) : null;

  return (
    <>
      <section className="relative overflow-hidden bg-linear-to-b from-brand-50 to-white">
        <div className="container-page relative py-12 md:py-16">
          <nav aria-label={d.common.breadcrumb} className="text-sm font-semibold text-slate-500">
            <Link href={href(locale, "home")} className="hover:text-brand-700">
              {locale === "sr" ? "Početna" : "Home"}
            </Link>
            <span className="mx-2">/</span>
            <Link href={href(locale, "services")} className="hover:text-brand-700">
              {d.servicesPage.title}
            </Link>
            <span className="mx-2">/</span>
            <Link href={href(locale, "services", categorySlug(t.category, locale))} className="hover:text-brand-700">
              {cat.title[locale]}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-ink">{t.h1[locale]}</span>
          </nav>
          <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-balance text-ink sm:text-5xl">{t.h1[locale]}</h1>
              <p className="lead mt-5">{t.intro[locale]}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={`${bookHref}?usluga=${t.bookService}`} className="btn btn-primary btn-lg">
                  <CalendarCheck className="h-5 w-5" /> {l.book}: {book ? (locale === "sr" ? book.nameSr : book.nameEn) : d.common.bookOnline}
                </Link>
                <a href={telLink} className="btn btn-outline btn-lg">
                  <Phone className="h-5 w-5" /> {clinic.phoneDisplay}
                </a>
              </div>
              {reviewed && reviewedAt && (
                <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-slate-600">
                  <ShieldCheck className="h-4 w-4 text-brand-600" /> {l.reviewed} {doctorTitle(reviewed.doctorName, locale)}, {fmtDateLong(reviewedAt, locale)}
                </p>
              )}
            </div>
            {book?.bookingMode === "instant" && (
              <QuickSlots
                service={book.slug}
                serviceName={locale === "sr" ? book.nameSr : book.nameEn}
                bookHref={bookHref}
                locale={locale}
                labels={{ title: d.common.nextSlots, all: d.common.allSlots }}
              />
            )}
          </div>
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="container-page grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div className="grid content-start gap-12">
            <div>
              <h2 className="text-2xl font-extrabold text-ink">{l.who}</h2>
              <ul className="mt-4 grid gap-3">
                {t.who[locale].map((w) => (
                  <Check key={w}>{w}</Check>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-ink">{l.steps}</h2>
              <ol className="mt-5 grid gap-4">
                {t.steps[locale].map((s, i) => (
                  <li key={s.t} className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 font-extrabold text-white">{i + 1}</span>
                    <span>
                      <span className="block font-bold text-ink">{s.t}</span>
                      <span className="mt-1 block text-[15px] leading-relaxed text-slate-600">{s.d}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-extrabold text-ink">
                <Clock className="h-6 w-6 text-brand-600" /> {l.duration}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-700">{t.duration[locale]}</p>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-ink">{l.after}</h2>
              <ul className="mt-4 grid gap-3">
                {t.aftercare[locale].map((w) => (
                  <Check key={w}>{w}</Check>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-ink">{l.faq}</h2>
              <div className="mt-4">
                <FaqList items={t.faq[locale]} />
              </div>
            </div>
            <p className="text-sm text-slate-500">{l.disclaimer}</p>
          </div>

          <aside className="grid content-start gap-6">
            {priced.length > 0 && (
              <div className="card p-6">
                <h2 className="text-lg font-extrabold text-ink">{l.prices}</h2>
                <ul className="mt-3 divide-y divide-slate-100">
                  {priced.map((s) => {
                    const p = priceParts(s, locale, words);
                    return (
                      <li key={s.id} className="flex items-start justify-between gap-4 py-3 text-[15px]">
                        <span className="text-ink">{locale === "sr" ? s.nameSr : s.nameEn}</span>
                        <span className="shrink-0 text-right">
                          <span className="block font-bold whitespace-nowrap text-ink">
                            {p.main}
                            {p.unit && <span className="font-medium text-slate-500"> {p.unit}</span>}
                          </span>
                          {p.eur && <span className="block text-xs text-slate-500">{p.eur}</span>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 text-xs text-slate-500">{l.pricesNote}</p>
              </div>
            )}
            {docs.length > 0 && (
              <div className="card p-6">
                <h2 className="text-lg font-extrabold text-ink">{l.doctors}</h2>
                <ul className="mt-4 grid gap-4">
                  {docs.map((doc) => (
                    <li key={doc.id} className="flex items-center gap-3">
                      <DoctorAvatar name={doc.name} color={doc.color} size="sm" />
                      <span>
                        <Link href={`${href(locale, "team")}#${doc.slug}`} className="block font-bold text-ink hover:text-brand-700">
                          {doctorTitle(doc.name, locale)}
                        </Link>
                        <span className="block text-sm text-slate-500">{teamContent(doc.slug)?.role[locale]}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Link href={href(locale, "services", categorySlug(t.category, locale))} className="text-sm font-bold text-brand-700 hover:text-brand-800">
              {l.more} {cat.title[locale]} →
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
