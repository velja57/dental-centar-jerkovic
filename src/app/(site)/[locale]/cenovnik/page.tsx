import type { Metadata } from "next";
import Link from "next/link";
import { DentalIcon } from "@/components/site/DentalIcon";
import { PageHero } from "@/components/site/ui";
import { isPhoneOnly, telLink } from "@/content/clinic";
import { categories } from "@/content/services";
import { getDict } from "@/lib/dictionaries";
import { priceParts } from "@/lib/format";
import { alternates, href, type Locale } from "@/lib/i18n";
import { getActiveServices } from "@/lib/public-data";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);
  return { title: t.pricesPage.metaTitle, description: t.pricesPage.metaDescription, alternates: alternates(locale, "prices") };
}

export default async function PricesPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);
  const svcs = await getActiveServices();
  const words = { free: t.common.free, onRequest: t.common.onRequest, from: t.common.from };
  const bookHref = href(locale, "booking");

  return (
    <>
      <PageHero crumbs={{ label: t.common.breadcrumb, items: [{ label: t.nav.home, href: href(locale, "home") }, { label: t.nav.prices }] }} title={t.pricesPage.title} subtitle={`${t.pricesPage.subtitle} ${t.payment}`}>
        <nav aria-label={t.pricesPage.title} className="no-scrollbar mt-8 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {categories.map((c) => (
            <a
              key={c.key}
              href={`#${c.key}`}
              className="flex shrink-0 items-center gap-2 rounded-full border border-brand-100 bg-white px-4 py-2 text-sm font-bold text-brand-800 hover:border-brand-300"
            >
              <DentalIcon name={c.icon} className="h-4 w-4" />
              {c.title[locale]}
            </a>
          ))}
        </nav>
      </PageHero>

      {/* Od 1024 px u dve kolone (redosled ide niz levu, pa niz desnu), pa je strana upola kraća */}
      <section className="py-8 md:pt-0 md:pb-20">
        <div className="container-page -mb-8 lg:columns-2 lg:gap-8">
          {categories.map((cat) => {
            const list = svcs.filter((s) => s.category === cat.key);
            if (list.length === 0) return null;
            return (
              <section key={cat.key} id={cat.key} className="scroll-mt-24 break-inside-avoid pb-8">
                <h2 className="flex items-center gap-3 text-xl font-semibold text-ink">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <DentalIcon name={cat.icon} />
                  </span>
                  {cat.title[locale]}
                </h2>
                <div className="mt-3 overflow-hidden rounded-3xl border border-slate-200 bg-white">
                  <table className="w-full text-left text-[15px]">
                    <thead className="sr-only">
                      <tr>
                        <th scope="col">{t.pricesPage.service}</th>
                        <th scope="col">{t.pricesPage.price}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {list.map((s) => {
                        const p = priceParts(s, locale, words);
                        const name = locale === "sr" ? s.nameSr : s.nameEn;
                        return (
                          <tr key={s.id} className="hover:bg-brand-50/40">
                            <td className="px-4 py-3 sm:px-5">
                              {isPhoneOnly(s.slug) ? (
                                <a href={telLink} className="font-medium text-ink hover:text-brand-700">
                                  {name}
                                </a>
                              ) : (
                                <Link href={`${bookHref}?usluga=${s.slug}`} className="font-medium text-ink hover:text-brand-700">
                                  {name}
                                </Link>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right sm:px-5">
                              <span className={`font-bold whitespace-nowrap ${s.priceType === "free" ? "text-brand-600" : "text-ink"}`}>{p.main}</span>
                              {p.unit && <span className="block text-xs text-slate-500">{p.unit}</span>}
                              {p.eur && <span className="block text-xs whitespace-nowrap text-slate-500">{p.eur}</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </>
  );
}
