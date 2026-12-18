import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarCheck, Clock, Mail, MapPin, Phone, Siren } from "@/components/site/icons";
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

/*
 * Kontakt na jednom mestu: levo kartica (telefon i poruke, adresa, radno vreme, zakazivanje), desno mapa,
 * ispod hitni slučajevi i pacijenti iz inostranstva.
 */
export default async function ContactPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const t = getDict(locale);
  const channels = [
    { href: telLink, label: clinic.phoneDisplay, hint: t.nav.call, icon: <Phone className="h-5 w-5" />, tone: "bg-brand-50 text-brand-700", external: false },
    { href: waLink(t.wa.greeting), label: t.contactPage.writeWhatsApp, icon: <WhatsAppIcon className="h-5 w-5" />, tone: "bg-[#25D366]/12 text-[#0F7A41]", external: true },
    { href: viberLink, label: t.contactPage.writeViber, icon: <ViberIcon className="h-5 w-5" />, tone: "bg-[#7360F2]/10 text-[#5b48d6]", external: false },
    { href: `mailto:${clinic.email}`, label: clinic.email, hint: t.contactPage.sendEmail, icon: <Mail className="h-5 w-5" />, tone: "bg-coral-50 text-coral-600", external: false },
  ];
  const link = "inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800";

  return (
    <>
      <PageHero crumbs={{ label: t.common.breadcrumb, items: [{ label: t.nav.home, href: href(locale, "home") }, { label: t.nav.contact }] }} title={t.contactPage.title} />
      <section className="py-8 md:pt-0 md:pb-20">
        <div className="container-page">
          <div className="grid gap-4 md:grid-cols-[1fr_1.2fr] lg:gap-6">
            <div className="card flex flex-col p-5 sm:p-7">
              <h2 className="sr-only">{t.contactPage.channels}</h2>
              <ul className="grid gap-1">
                {channels.map((c) => (
                  <li key={c.href}>
                    <a
                      href={c.href}
                      {...(c.external ? { target: "_blank", rel: "noopener" } : {})}
                      className="group -mx-2 flex items-center gap-3 rounded-2xl p-2 transition hover:bg-slate-50"
                    >
                      <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${c.tone}`}>{c.icon}</span>
                      <span className="min-w-0 font-semibold wrap-anywhere text-ink group-hover:text-brand-700">
                        {c.hint && <span className="sr-only">{c.hint}: </span>}
                        {c.label}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
                  <MapPin className="h-5 w-5 text-brand-600" /> {t.contactPage.findUs}
                </h2>
                <p className="mt-2 text-[15px] text-slate-700">
                  {clinic.address.street}, {clinic.address.postalCode} {clinic.address.city}, {clinic.address.region}
                </p>
                <div className="flex flex-wrap gap-x-5">
                  <a href={mapsDirectionsUrl} target="_blank" rel="noopener" className={link}>
                    {t.common.openInMaps} <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <Link href={href(locale, "directions")} className={link}>
                    {t.location.directionsPage} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="mt-3">
                <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-ink">
                  <Clock className="h-5 w-5 text-brand-600" /> {t.common.hours}
                </h2>
                <HoursList locale={locale} closedLabel={t.common.closed} status grouped />
              </div>

              <div className="mt-auto grid pt-6">
                <Link href={href(locale, "booking")} className="btn btn-primary btn-lg">
                  <CalendarCheck className="h-5 w-5" /> {t.common.bookOnline}
                </Link>
              </div>
            </div>
            <MapFacade embedUrl={mapsEmbedUrl} title={clinic.mapsQuery} buttonLabel={t.common.showMap} note={t.common.mapNote} />
          </div>

          {/* Hitni slučajevi (samo telefonom) i pacijenti iz inostranstva (procena preko WhatsApp-a) */}
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:mt-6 lg:gap-6">
            <div className="flex gap-3 rounded-3xl bg-coral-50 p-5 sm:p-6">
              <Siren className="mt-0.5 h-5 w-5 shrink-0 text-coral-600" />
              <div>
                <h2 className="text-lg font-semibold text-ink">{t.emergency.title}</h2>
                <p className="mt-1 text-[15px] leading-relaxed text-slate-700">{t.emergency.text}</p>
                <AmbulanceNote text={t.emergency.danger} className="mt-1 text-sm leading-relaxed text-slate-700" />
              </div>
            </div>
            <div className="flex gap-3 rounded-3xl bg-brand-50 p-5 sm:p-6">
              <DentalIcon name="implant" className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
              <div>
                <h2 className="text-lg font-semibold text-ink">{t.abroad.title}</h2>
                <p className="mt-1 text-[15px] leading-relaxed text-slate-700">{t.abroad.text}</p>
                <a href={waLink(t.wa.abroad)} target="_blank" rel="noopener" className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#0F7A41] hover:underline">
                  <WhatsAppIcon className="h-4 w-4" /> {t.abroad.cta}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
