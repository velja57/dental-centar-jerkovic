import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck } from "@/components/site/icons";
import { DoctorPortrait, PageHero } from "@/components/site/ui";
import { teamContent } from "@/content/team";
import { getDict } from "@/lib/dictionaries";
import { alternates, href, type Locale } from "@/lib/i18n";
import { getActiveDoctors } from "@/lib/public-data";
import { doctorTitle } from "@/lib/site";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);
  return { title: t.teamPage.metaTitle, description: t.teamPage.metaDescription, alternates: alternates(locale, "team") };
}

export default async function TeamPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);
  const docs = await getActiveDoctors();
  // Lokalni pregled (npm run dev): na portretu piše gde ide fotografija
  const preview = process.env.NODE_ENV !== "production";

  return (
    <>
      <PageHero crumbs={{ label: t.common.breadcrumb, items: [{ label: t.nav.home, href: href(locale, "home") }, { label: t.nav.team }] }} title={t.teamPage.title} />
      <section className="py-8 md:pt-0 md:pb-20">
        <div className="container-page grid gap-6 lg:grid-cols-3">
          {docs.map((d) => {
            const c = teamContent(d.slug);
            return (
              <article key={d.id} id={d.slug} className="card group flex scroll-mt-24 flex-col p-5 sm:p-8">
                {/* Telefon i tablet: mali portret uz ime, da sve troje stane bez dugog skrolovanja */}
                <div className="flex items-center gap-4 sm:gap-6 lg:block">
                  <div className="w-28 shrink-0 sm:w-40 lg:w-auto">
                    <DoctorPortrait
                      name={d.name}
                      photo={c?.photo?.src}
                      alt={c?.photo?.alt[locale]}
                      sizes="(min-width: 1024px) 30vw, 160px"
                      note={preview ? (locale === "sr" ? "Ovde ide fotografija doktora" : "Doctor's photo goes here") : undefined}
                    />
                  </div>
                  <div className="min-w-0 lg:mt-6">
                    <h2 className="text-xl font-semibold text-ink">{doctorTitle(d.name, locale)}</h2>
                    <p className="mt-1 text-sm font-bold text-brand-700">{c?.role[locale]}</p>
                  </div>
                </div>
                <p className="mt-4 flex-1 text-[15px] leading-relaxed text-slate-600 lg:mt-5">{c?.bio[locale]}</p>
                <Link href={`${href(locale, "booking")}?doktor=${d.slug}`} className="btn btn-primary mt-5 lg:mt-7">
                  <CalendarCheck className="h-4 w-4" /> {t.teamPage.bookWith}
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
