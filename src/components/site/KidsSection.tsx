import Link from "next/link";
import { ArrowRight, Award, CalendarCheck, HeartHandshake, MessagesSquare, Smile, Sparkles, Star } from "@/components/site/icons";
import { clinic } from "@/content/clinic";
import { images } from "@/content/images";
import type { Dict } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";
import { Photo } from "./Photo";
import { DoctorLink, type DoctorRef } from "./ui";

const ICONS = [Smile, MessagesSquare, HeartHandshake, Award];

/**
 * „Za najmlađe“: zašto deca kod nas dolaze bez straha. Koristi se na početnoj i na stranici dečje stomatologije.
 * Na početnoj „more“ dodaje link ka stranici dečje stomatologije (ta stranica je glavna za pretragu „dečji stomatolog“),
 * a „doctor“ pokazuje ko pregleda dete (stranica dečje stomatologije već ima deo „Ko vas leči“).
 */
export function KidsSection({
  t,
  locale,
  bookHref,
  free,
  more,
  doctor,
  className = "",
}: {
  t: Dict;
  locale: Locale;
  bookHref: string;
  free: boolean;
  more?: { href: string; label: string };
  doctor?: DoctorRef & { review: { author: string; text: string } };
  className?: string;
}) {
  const k = t.kids;
  return (
    <section data-reveal="" className={`relative overflow-hidden py-24 md:py-32 ${className}`}>
      {/* Telefon: naslov, pa fotografija, pa detalji. Računar: fotografija levo, sav tekst desno. */}
      <div className="container-page relative grid lg:grid-cols-[0.85fr_1.15fr] lg:gap-x-16">
        <div className="lg:col-start-2 lg:row-start-1 lg:self-end">
          <h2 className="h2">{k.title}</h2>
          <p className="lead mt-4">{k.subtitle}</p>
        </div>

        <div className="relative mx-auto mt-10 w-full max-w-sm lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:max-w-none lg:self-center">
          <div className="arch relative aspect-[4/5] overflow-hidden bg-brand-100 shadow-soft">
            <Photo src={images.kidsBrushing.src} alt={images.kidsBrushing.alt[locale]} fill sizes="(min-width: 1024px) 36vw, 92vw" className="object-cover" />
          </div>
          {/* Diploma hrabrosti: mala kartica preko fotografije */}
          <div className="group absolute -right-2 -bottom-8 w-52 -rotate-3 rounded-3xl border-2 border-dashed border-brand-200 bg-white p-5 text-center shadow-lift transition duration-500 hover:rotate-0 sm:-right-8">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <Award className="ico-live h-7 w-7" strokeWidth={1.25} />
            </span>
            <p className="mt-3 text-lg leading-tight font-semibold tracking-tight text-ink">{k.diploma.title}</p>
            <p className="mt-1 text-sm text-slate-500">{k.diploma.text}</p>
            <span className="mt-2 flex justify-center gap-0.5" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </span>
          </div>
        </div>

        <div className="mt-16 lg:col-start-2 lg:row-start-2 lg:mt-10 lg:self-start">
          {/* Od 1024 do 1280 px desna kolona je uska, pa su tu stavke jedna ispod druge */}
          <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {k.items.map((item, i) => {
              const Icon = ICONS[i] ?? Smile;
              return (
                <li key={item.title} className="group flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition duration-300 group-hover:bg-brand-600 group-hover:text-white">
                    <Icon className="ico-live h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-lg font-semibold text-ink">{item.title}</span>
                    <span className="mt-1 block text-[15px] leading-relaxed text-slate-600">{item.text}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          {doctor && <DoctorLink lead={k.doctorLead} doctor={doctor} className="mt-9" />}
          {/* Recenzija roditelja uz doktorku: običan tekst, bez kartice i zvezdica, da ne nadjača sadržaj */}
          {doctor && (
            <figure className="mt-4 max-w-lg text-[15px] leading-relaxed text-pretty text-slate-600">
              <blockquote>
                {t.heroReview.quote[0]}
                {doctor.review.text}
                {t.heroReview.quote[1]}
              </blockquote>
              <figcaption className="text-sm text-slate-500">
                {doctor.review.author},{" "}
                <a href={clinic.google.reviewsUrl} target="_blank" rel="noopener" data-track="reviews_click" className="inline-flex min-h-11 items-center underline decoration-slate-300 underline-offset-4 hover:text-brand-700">
                  {t.heroReview.source}
                </a>
              </figcaption>
            </figure>
          )}
          <div className={`${doctor ? "mt-6" : "mt-10"} flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5`}>
            <Link href={`${bookHref}?usluga=prvi-pregled-deteta`} className="btn btn-primary btn-lg">
              <CalendarCheck className="h-5 w-5" /> {k.cta}
            </Link>
            {free && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-brand-700">
                <Sparkles className="h-4 w-4" /> {k.free}
              </span>
            )}
          </div>
          {more && (
            <Link href={more.href} className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-medium text-brand-700 hover:text-brand-800">
              {more.label} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
