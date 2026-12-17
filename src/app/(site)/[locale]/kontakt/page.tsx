import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Clock, Mail, MapPin, Phone, Siren } from "@/components/site/icons";
import { ViberIcon, WhatsAppIcon } from "@/components/site/BrandIcons";
import { AmbulanceNote } from "@/components/site/AmbulanceNote";
import { DentalIcon } from "@/components/site/DentalIcon";
import { HoursList } from "@/components/site/HoursList";
import { MapFacade } from "@/components/site/MapFacade";
import { PageHero } from "@/components/site/ui";
import { clinic, mapsDirectionsUrl, mapsEmbedUrl, telLink, viberLink, waLink } from "@/content/clinic";
import { fill, getDict } from "@/lib/dictionaries";
import { alternates, href, type Locale } from "@/lib/i18n";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);
  const description = fill(t.contactPage.metaDescription, {
    name: clinic.name,
    street: clinic.address.street,
    postal: clinic.address.postalCode,
    phone: clinic.phoneDisplay,
  });
  return { title: t.contactPage.metaTitle, description, alternates: alternates(locale, "contact") };
}

export default async function ContactPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);
  const channels = [
    { href: telLink, label: t.nav.call, value: clinic.phoneDisplay, icon: <Phone className="h-6 w-6" />, tone: "bg-brand-50 text-brand-700", external: false },
    { href: waLink(t.wa.greeting), label: t.contactPage.writeWhatsApp, value: "WhatsApp", icon: <WhatsAppIcon className="h-6 w-6" />, tone: "bg-[#25D366]/12 text-[#0F7A41]", external: true },
    { href: viberLink, label: t.contactPage.writeViber, value: "Viber", icon: <ViberIcon className="h-6 w-6" />, tone: "bg-[#7360F2]/10 text-[#5b48d6]", external: false },
    { href: `mailto:${clinic.email}`, label: t.contactPage.sendEmail, value: clinic.email, icon: <Mail className="h-6 w-6" />, tone: "bg-coral-50 text-coral-600", external: false },
  ];

  return (
    <>
      <PageHero crumbs={{ label: t.common.breadcrumb, items: [{ label: t.nav.home, href: href(locale, "home") }, { label: t.nav.contact }] }} title={t.contactPage.title} subtitle={t.contactPage.subtitle}>
        <Link href={href(locale, "booking")} className="btn btn-primary btn-lg mt-8">
          <CalendarCheck className="h-5 w-5" /> {t.common.bookOnline}
        </Link>
      </PageHero>
      <section className="py-8 md:pt-0 md:pb-16">
        <div className="container-page">
          <h2 className="sr-only">{t.contactPage.channels}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {channels.map((c) => (
              <a
                key={c.label}
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noopener" } : {})}
                className="card group flex flex-col gap-4 p-6 transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${c.tone}`}>{c.icon}</span>
                <span>
                  <span className="block text-sm font-semibold text-slate-500">{c.label}</span>
                  <span className="mt-0.5 block font-bold break-all text-ink">{c.value}</span>
                </span>
              </a>
            ))}
          </div>
          {/* Hitni slučajevi (samo telefonom) i pacijenti iz inostranstva (procena preko WhatsApp-a) */}
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="flex gap-4 rounded-3xl bg-coral-50 p-6">
              <Siren className="mt-0.5 h-6 w-6 shrink-0 text-coral-600" />
              <div>
                <h2 className="text-lg font-bold text-ink">{t.emergency.title}</h2>
                <p className="mt-1 text-[15px] leading-relaxed text-slate-700">{t.emergency.text}</p>
                <a href={telLink} className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-bold text-coral-700 hover:text-coral-800">
                  <Phone className="h-4 w-4" /> {clinic.phoneDisplay}
                </a>
                <AmbulanceNote text={t.emergency.danger} className="mt-1 text-sm leading-relaxed text-slate-700" />
              </div>
            </div>
            <div className="flex gap-4 rounded-3xl bg-brand-50 p-6">
              <DentalIcon name="implant" className="mt-0.5 h-6 w-6 shrink-0 text-brand-700" />
              <div>
                <h2 className="text-lg font-bold text-ink">{t.abroad.title}</h2>
                <p className="mt-1 text-[15px] leading-relaxed text-slate-700">{t.abroad.text}</p>
                <a href={waLink(t.wa.abroad)} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#0F7A41] hover:underline">
                  <WhatsAppIcon className="h-4 w-4" /> {t.abroad.cta}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="py-8 md:pt-0 md:pb-28">
        <div className="container-page grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <MapFacade embedUrl={mapsEmbedUrl} title={clinic.mapsQuery} buttonLabel={t.common.showMap} note={t.common.mapNote} />
          <div className="card p-7">
            <h2 className="text-xl font-semibold text-ink">{t.contactPage.findUs}</h2>
            <p className="mt-4 flex gap-2.5 text-[15px] text-slate-700">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
              <span>
                {clinic.address.street}
                <br />
                {clinic.address.postalCode} {clinic.address.city}, {clinic.address.region}
              </span>
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              <a href={mapsDirectionsUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700">
                {t.common.directions} <ArrowRight className="h-4 w-4" />
              </a>
              <a href={clinic.google.reviewsUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700">
                {t.common.openInMaps} <ArrowRight className="h-4 w-4" />
              </a>
              <Link href={href(locale, "directions")} className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700">
                {locale === "sr" ? "Kako do nas" : "How to find us"} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <h3 className="mt-8 flex items-center gap-2 text-lg font-bold text-ink">
              <Clock className="h-5 w-5 text-brand-600" /> {t.common.hours}
            </h3>
            <div className="mt-3">
              <HoursList locale={locale} closedLabel={t.common.closed} status />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
