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
  className = "pt-9 pb-7 md:py-20",
}: {
  t: Dict;
  locale: Locale;
  bookHref: string;
  free: boolean;
  more?: { href: string; label: string };
  doctor?: DoctorRef & { review: { author: string; text: string } };
  /** Razmak gore i dole: podrazumevano isti kao kod ostalih sekcija (telefon 36 px gore, 28 px dole; od tableta 80 + 80 px).
   *  Početna dole stavlja 16 px, jer tamo poslednji link ima polje za dodir od 44 px. */
  className?: string;
}) {
  const k = t.kids;
  return (
    <section data-reveal="" className={`relative overflow-hidden ${className}`}>
      {/* Telefon: naslov, pa fotografija, pa detalji. Od tableta: fotografija levo, sav tekst desno. */}
      <div className="container-page relative grid md:grid-cols-[0.85fr_1.15fr] md:gap-x-10 lg:gap-x-16">
        <div className="md:col-start-2 md:row-start-1 md:self-end">
          <h2 className="h2">{k.title}</h2>
          <p className="lead mt-4">{k.subtitle}</p>
        </div>

        <div className="relative mx-auto mt-10 w-full max-w-sm md:col-start-1 md:row-span-2 md:row-start-1 md:mt-0 md:max-w-none md:self-center">
          {/* Na računaru kvadrat (niža sekcija); lica i četkica su u sredini, pa se ništa bitno ne seče */}
          <div className="arch relative aspect-[4/5] overflow-hidden bg-brand-100 shadow-soft lg:aspect-square">
            <Photo src={images.kidsBrushing.src} alt={images.kidsBrushing.alt[locale]} fill sizes="(min-width: 1024px) 36vw, 92vw" className="object-cover" />
          </div>
          {doctor ? (
            /* Ko pregleda dete i šta kaže roditelj, u jednoj kartici. Do 1536 px ulazi u dno fotografije (desna kolona je
               tada ionako viša, pa sekcija ne raste); od 1536 px stoji preko fotografije dole levo, poravnata sa ivicom
               sadržaja, a lice mlađeg dečaka i četkica ostaju vidljivi. */
            <figure className="relative z-10 mx-4 -mt-16 rounded-3xl bg-white p-5 shadow-lift ring-1 ring-slate-900/5 sm:mx-6 md:mx-3 lg:mx-6 2xl:absolute 2xl:-bottom-10 2xl:left-0 2xl:mx-0 2xl:mt-0 2xl:w-[22rem] 2xl:p-6">
              <DoctorLink lead={k.doctorLead} doctor={doctor} />
              <blockquote className="mt-4 text-[15px] leading-relaxed text-pretty text-slate-600">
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
          ) : (
            /* Diploma hrabrosti: mala kartica preko fotografije (stranica dečje stomatologije) */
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
          )}
        </div>

        <div className={`${doctor ? "mt-10" : "mt-16"} md:col-start-2 md:row-start-2 md:mt-8 md:self-start`}>
          {/* Od 768 do 1280 px desna kolona je uska, pa su tu stavke jedna ispod druge */}
          <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2 md:grid-cols-1 md:gap-y-6 xl:grid-cols-2">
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
          <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 lg:mt-10">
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
