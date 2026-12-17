import type { Metadata } from "next";
import { Car, Clock, DoorOpen, MapPin, Navigation, Phone, TrainFront } from "@/components/site/icons";
import { WhatsAppIcon } from "@/components/site/BrandIcons";
import { HoursList } from "@/components/site/HoursList";
import { JsonLd } from "@/components/site/JsonLd";
import { MapFacade } from "@/components/site/MapFacade";
import { PageHero } from "@/components/site/ui";
import { clinic, mapsDirectionsUrl, mapsEmbedUrl, telLink, waLink } from "@/content/clinic";
import { getDict } from "@/lib/dictionaries";
import { alternates, href, type Locale } from "@/lib/i18n";
import { breadcrumbJsonLd } from "@/lib/jsonld";

export const revalidate = 86400;

type Props = { params: Promise<{ locale: string }> };

const T = {
  sr: {
    title: "Kako do nas",
    metaTitle: "Kako do stomatološke ordinacije u Batajnici",
    description: `Adresa, navigacija i radno vreme ordinacije ${clinic.name}: ${clinic.address.street}, Batajnica. Putanja iz Zemun Polja, Altine, Busija, Ugrinovaca i Nove Pazove.`,
    subtitle: `${clinic.address.street}, ${clinic.address.postalCode} ${clinic.address.city}`,
    navigate: "Navigacija",
    fromTitle: "Putanja do nas iz okoline",
    fromNote: "Otvara Google Mape sa putanjom od izabranog mesta do ordinacije (kolima, prevozom ili peške, kako izaberete).",
    from: "Iz",
    arrival: "Dolazak",
    parking: "Parking",
    transport: "Javni prevoz",
    entrance: "Ulaz",
    help: "Ne snalazite se? Pozovite nas ili pošaljite poruku, rado ćemo vas uputiti.",
    hours: "Radno vreme",
  },
  en: {
    title: "How to find us",
    metaTitle: "How to find our dental clinic in Batajnica, Belgrade",
    description: `Address, directions and opening hours of ${clinic.name}: ${clinic.address.street}, Batajnica, Belgrade. Routes from Zemun Polje, Altina, Busije, Ugrinovci and Nova Pazova.`,
    subtitle: `${clinic.address.street}, ${clinic.address.postalCode} ${clinic.address.city}, Belgrade`,
    navigate: "Directions",
    fromTitle: "Directions from nearby areas",
    fromNote: "Opens Google Maps with a route from the chosen place to the clinic (by car, public transport or on foot).",
    from: "From",
    arrival: "Arriving",
    parking: "Parking",
    transport: "Public transport",
    entrance: "Entrance",
    help: "Can't find us? Call or message us and we'll guide you.",
    hours: "Opening hours",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  return { title: T[locale].metaTitle, description: T[locale].description, alternates: alternates(locale, "directions") };
}

/** Kako do ordinacije: samo provereni podaci (adresa, tačka sa Google profila, radno vreme) i putanje koje računa Google. */
export default async function DirectionsPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const t = T[locale];
  const d = getDict(locale);
  const dest = `${encodeURIComponent(clinic.mapsQuery)}&destination_place_id=${clinic.google.placeId}`;
  const { lat, lng } = clinic.geo;
  const apps = [
    { label: "Google Mape", href: mapsDirectionsUrl },
    { label: "Apple Mape", href: `https://maps.apple.com/?daddr=${lat},${lng}&q=${encodeURIComponent(clinic.name)}` },
    { label: "Waze", href: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes` },
  ];
  const areas = clinic.areaServed.filter((a) => a !== "Batajnica");
  const arrival = [
    { icon: Car, label: t.parking, text: clinic.arrival.parking?.[locale] },
    { icon: TrainFront, label: t.transport, text: clinic.arrival.transport?.[locale] },
    { icon: DoorOpen, label: t.entrance, text: clinic.arrival.entrance?.[locale] },
  ].filter((a) => a.text);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(locale, [{ name: t.title }])} />
      <PageHero crumbs={{ label: d.common.breadcrumb, items: [{ label: d.nav.home, href: href(locale, "home") }, { label: d.nav.contact, href: href(locale, "contact") }, { label: t.title }] }} title={t.title} subtitle={t.subtitle}>
        <div className="mt-8 flex flex-wrap gap-3">
          {apps.map((a, i) => (
            <a key={a.label} href={a.href} target="_blank" rel="noopener" className={`btn ${i === 0 ? "btn-primary" : "btn-outline"}`}>
              <Navigation className="h-4 w-4" /> {i === 0 ? `${t.navigate}: ${a.label}` : a.label}
            </a>
          ))}
        </div>
      </PageHero>

      <section className="py-8 md:pt-0 md:pb-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div className="grid content-start gap-8">
            <div className="h-80 md:h-96">
              <MapFacade embedUrl={mapsEmbedUrl} title={clinic.mapsQuery} buttonLabel={d.common.showMap} note={d.common.mapNote} />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-ink">{t.fromTitle}</h2>
              <p className="mt-2 text-sm text-slate-500">{t.fromNote}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {areas.map((a) => (
                  <a
                    key={a}
                    href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${a}, Srbija`)}&destination=${dest}`}
                    target="_blank"
                    rel="noopener"
                    data-track="directions_click"
                    className="rounded-full border border-brand-200 bg-white px-4 py-2 text-sm font-bold text-brand-800 hover:border-brand-400 hover:bg-brand-50"
                  >
                    {t.from} {a} →
                  </a>
                ))}
              </div>
            </div>
            {arrival.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold text-ink">{t.arrival}</h2>
                <ul className="mt-4 grid gap-4">
                  {arrival.map(({ icon: Icon, label, text }) => (
                    <li key={label} className="flex gap-3">
                      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                      <span>
                        <span className="block font-bold text-ink">{label}</span>
                        <span className="block text-[15px] text-slate-700">{text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="grid content-start gap-6">
            <div className="card p-6">
              <p className="flex items-start gap-3 text-[15px] text-ink">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                <span>
                  <strong className="block">{clinic.name}</strong>
                  {clinic.address.street}, {clinic.address.postalCode} {clinic.address.city}
                </span>
              </p>
              <h2 className="mt-6 flex items-center gap-2 font-bold text-ink">
                <Clock className="h-5 w-5 text-brand-600" /> {t.hours}
              </h2>
              <div className="mt-3">
                <HoursList locale={locale} closedLabel={d.common.closed} status />
              </div>
            </div>
            <div className="card p-6">
              <p className="text-[15px] text-slate-700">{t.help}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={telLink} className="btn btn-outline">
                  <Phone className="h-4 w-4" /> {clinic.phoneDisplay}
                </a>
                <a href={waLink(d.wa.greeting)} target="_blank" rel="noopener" className="btn bg-[#25D366]/12 text-[#0F7A41]">
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
