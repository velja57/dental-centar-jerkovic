import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "@/components/site/icons";
import { Photo } from "@/components/site/Photo";
import { PageHero } from "@/components/site/ui";
import { categories } from "@/content/services";
import { getDict } from "@/lib/dictionaries";
import { alternates, href, serviceCategoryHref, type Locale } from "@/lib/i18n";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);
  return { title: t.servicesPage.metaTitle, description: t.servicesPage.metaDescription, alternates: alternates(locale, "services") };
}

/**
 * „Usluge“: sedam oblasti kao kartice (fotografija, naziv, par reči) i prečica za one koji nisu sigurni.
 * Cene i opisi su na stranicama oblasti i u cenovniku, pa se ovde ne ponavljaju. Telefon: redovi sa malom slikom.
 */
export default async function ServicesPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);
  const card = "group flex h-full items-center gap-4 overflow-hidden rounded-2xl sm:flex-col sm:items-stretch sm:gap-0 sm:rounded-3xl";

  return (
    <>
      <PageHero crumbs={{ label: t.common.breadcrumb, items: [{ label: t.nav.home, href: href(locale, "home") }, { label: t.nav.services }] }} title={t.servicesPage.heading}>
        <Link href={href(locale, "prices")} className="group mt-2 inline-flex min-h-11 items-center gap-1.5 font-medium text-brand-700 hover:text-brand-800">
          {t.home.treatments.pricesLink} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
      </PageHero>
      <section className="py-8 md:pt-0 md:pb-20">
        <ul className="container-page grid gap-2.5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {categories.map((cat) => (
            <li key={cat.key}>
              <Link href={serviceCategoryHref(locale, cat.key)} className={`${card} bg-white p-2.5 ring-1 ring-slate-200 transition duration-300 hover:shadow-lift sm:p-0`}>
                <span className="relative block size-20 shrink-0 overflow-hidden rounded-xl bg-brand-50 sm:aspect-[4/3] sm:size-auto sm:w-full sm:rounded-none">
                  <Photo
                    src={cat.image.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 80px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </span>
                <span className="min-w-0 sm:p-5">
                  <h2 className="text-lg leading-snug font-semibold text-ink group-hover:text-brand-700">{cat.title[locale]}</h2>
                  <p className="mt-1 text-sm leading-snug text-slate-600">{cat.hint[locale]}</p>
                </span>
              </Link>
            </li>
          ))}
          {/* Osmo polje mreže: ista prečica kao na početnoj */}
          <li>
            <Link
              href={`${href(locale, "booking")}?usluga=prvi-pregled`}
              data-track="booking_cta_click"
              className="group flex h-full items-center gap-4 rounded-2xl bg-brand-700 p-4 text-white transition hover:bg-brand-800 sm:min-h-44 sm:flex-col sm:items-start sm:justify-end sm:rounded-3xl sm:p-5"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/15">
                <Sparkles className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1 sm:flex-none">
                <span className="block text-lg leading-snug font-semibold">{t.home.treatments.notSure.title}</span>
                <span className="mt-1 block text-sm leading-snug text-white/85">{t.home.treatments.notSure.cta}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 transition group-hover:translate-x-0.5 sm:hidden" />
            </Link>
          </li>
        </ul>
      </section>
    </>
  );
}
