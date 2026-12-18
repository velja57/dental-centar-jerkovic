import Link from "next/link";
import { ArrowRight, Award, CalendarCheck, HeartHandshake, Smile } from "@/components/site/icons";
import { clinic } from "@/content/clinic";
import { images } from "@/content/images";
import type { Dict } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";
import { Photo } from "./Photo";
import { DoctorAvatar, type DoctorRef } from "./ui";

// Ikonica uz svaku tačku (redom kao t.kids.points)
const ICONS = [Smile, HeartHandshake, Award];

/**
 * „Za najmlađe“: zašto deca kod nas dolaze bez straha, u tri kratke tačke. Koristi se na početnoj i na stranici
 * dečje stomatologije. Na početnoj „more“ dodaje link ka toj stranici (ona je glavna za pretragu „dečji stomatolog“),
 * a „doctor“ donosi recenziju roditelja i ko pregleda dete (na stranici dečje stomatologije doktor je već na vrhu).
 */
export function KidsSection({
  t,
  locale,
  bookHref,
  free,
  more,
  doctor,
}: {
  t: Dict;
  locale: Locale;
  bookHref: string;
  free: boolean;
  more?: { href: string; label: string };
  doctor?: DoctorRef & { review: { author: string; text: string } };
}) {
  const k = t.kids;
  return (
    <section data-reveal="" className="bg-sand-50 py-8 md:py-20">
      {/* Telefon: naslov, pa fotografija, pa detalji. Od tableta: fotografija levo, sav tekst desno. */}
      <div className="container-page grid md:grid-cols-[0.85fr_1.15fr] md:gap-x-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-x-20">
        <div className="md:col-start-2 md:row-start-1 md:self-end">
          <h2 className="h2">{k.title}</h2>
          <p className="lead mt-4 max-w-xl">{k.subtitle}</p>
        </div>

        <div className="mt-8 md:col-start-1 md:row-span-2 md:row-start-1 md:mt-0 md:self-center">
          {/* Kvadratni luk: lica i četkica su u sredini, pa se ništa bitno ne seče */}
          <div className="arch relative mx-auto aspect-square w-full max-w-sm overflow-hidden bg-brand-100 shadow-soft md:max-w-none">
            <Photo src={images.kidsBrushing.src} alt={images.kidsBrushing.alt[locale]} fill sizes="(min-width: 1024px) 32vw, (min-width: 768px) 36vw, 92vw" className="object-cover" />
          </div>
        </div>

        <div className="mt-8 md:col-start-2 md:row-start-2 md:mt-5 md:self-start">
          <ul className="grid gap-2">
            {k.points.map((point, i) => {
              const Icon = ICONS[i] ?? Smile;
              return (
                <li key={point} className="group flex items-center gap-3.5 text-[17px] leading-snug font-medium text-ink">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 transition duration-300 group-hover:bg-brand-600 group-hover:text-white">
                    <Icon className="ico-live h-5 w-5" />
                  </span>
                  {point}
                </li>
              );
            })}
          </ul>

          {doctor && (
            /* Šta kaže roditelj i ko pregleda dete, u jednoj kartici */
            <figure className="mt-5 max-w-xl rounded-3xl bg-white p-5">
              <blockquote className="leading-relaxed text-pretty text-ink">
                {t.heroReview.quote[0]}
                {doctor.review.text}
                {t.heroReview.quote[1]}
              </blockquote>
              <figcaption className="mt-3 flex items-center gap-3">
                <DoctorAvatar name={doctor.name} photo={doctor.photo} size="sm" />
                <span className="min-w-0 text-sm leading-snug">
                  <Link href={doctor.href} className="block font-semibold text-ink hover:text-brand-700">
                    {doctor.title}, <span className="whitespace-nowrap">{doctor.role}</span>
                  </Link>
                  <span className="block text-slate-600">
                    {doctor.review.author},{" "}
                    <a href={clinic.google.reviewsUrl} target="_blank" rel="noopener" data-track="reviews_click" className="inline-block py-1 underline decoration-slate-300 underline-offset-4 hover:text-brand-700">
                      {t.heroReview.source}
                    </a>
                  </span>
                </span>
              </figcaption>
            </figure>
          )}

          <div className="mt-5 flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
            <Link href={`${bookHref}?usluga=prvi-pregled-deteta`} className="btn btn-primary btn-lg text-center whitespace-normal sm:whitespace-nowrap">
              <CalendarCheck className="h-5 w-5 shrink-0" /> {free ? k.ctaFree : k.cta}
            </Link>
            {/* Polje za dodir je 44 px, a red teksta 24 px: na telefonu donjih 10 px ulazi u razmak sekcije,
                pa je tekst od ivice sekcije udaljen isto kao sadržaj u ostalim sekcijama */}
            {more && (
              <Link href={more.href} className="-mb-2.5 inline-flex min-h-11 items-center gap-1.5 font-medium text-brand-700 hover:text-brand-800 sm:mb-0">
                {more.label} <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
