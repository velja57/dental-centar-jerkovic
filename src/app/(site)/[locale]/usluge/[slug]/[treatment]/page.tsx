import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/site/JsonLd";
import { TreatmentArticle } from "@/components/site/TreatmentArticle";
import { categorySlugs } from "@/content/category-slugs";
import { categoryBySlug, categorySlug, getCategory } from "@/content/services";
import { treatmentBySlug, treatments } from "@/content/treatments";
import { treatmentApprovals } from "@/lib/approvals";
import { getDict } from "@/lib/dictionaries";
import { href, type Locale } from "@/lib/i18n";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/jsonld";
import { getActiveDoctors, getActiveServices } from "@/lib/public-data";

// Odobrenje stomatologa i cene se proveravaju najviše jednom na sat; posle odobrenja u adminu stranica se odmah osvežava.
export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { locale: string; slug: string } }) {
  const locale = params.locale as Locale;
  const cat = categorySlugs.find((c) => c[locale] === params.slug);
  return treatments.filter((t) => t.category === cat?.key).map((t) => ({ treatment: t.slug[locale] }));
}

type Props = { params: Promise<{ locale: string; slug: string; treatment: string }> };

async function load(p: Props["params"]) {
  const { locale: l, slug, treatment } = await p;
  const locale = l as Locale;
  const cat = categoryBySlug(slug, locale);
  const t = treatmentBySlug(treatment, locale);
  if (!cat || !t || t.category !== cat.key) return null;
  const approval = (await treatmentApprovals()).get(t.key);
  // Medicinski sadržaj je javan samo kada ga je stomatolog odobrio (tačno ovu verziju teksta)
  if (approval?.status !== "approved") return null;
  return { locale, t, approval };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  const { locale, t } = data;
  const sr = href("sr", "services", categorySlug(t.category, "sr"), t.slug.sr);
  const en = href("en", "services", categorySlug(t.category, "en"), t.slug.en);
  return {
    title: t.title[locale],
    description: t.description[locale],
    alternates: { canonical: locale === "sr" ? sr : en, languages: { sr, en, "x-default": sr } },
  };
}

export default async function TreatmentPage({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const { locale, t, approval } = data;
  const d = getDict(locale);
  const [services, doctors] = await Promise.all([getActiveServices(), getActiveDoctors()]);
  const cat = getCategory(t.category)!;
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd(locale, [
            { name: d.servicesPage.title, path: href(locale, "services") },
            { name: cat.title[locale], path: href(locale, "services", categorySlug(t.category, locale)) },
            { name: t.h1[locale] },
          ]),
          faqJsonLd(t.faq[locale]),
        ]}
      />
      <TreatmentArticle
        t={t}
        locale={locale}
        services={services}
        doctors={doctors}
        reviewed={approval.status === "approved" ? { doctorName: approval.doctorName, at: approval.at } : null}
      />
    </>
  );
}
