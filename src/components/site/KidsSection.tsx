import Link from "next/link";
import { ArrowRight, Award, CalendarCheck, HeartHandshake, MessagesSquare, Smile, Sparkles, Star } from "lucide-react";
import { clinic } from "@/content/clinic";
import { images } from "@/content/images";
import type { Dict } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";
import { Photo } from "./Photo";
import { DoctorAvatar } from "./ui";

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
  doctor?: { name: string; title: string; role: string; color: string; photo?: string; href: string; review: { author: string; text: string } };
  className?: string;
}) {
  const k = t.kids;
  return (
    <section className={`relative overflow-hidden bg-coral-50/70 py-20 md:py-28 ${className}`}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-coral-100/70 blur-3xl" />
      {/* Telefon: naslov, pa fotografija, pa detalji. Računar: fotografija levo, sav tekst desno. */}
      <div className="container-page relative grid lg:grid-cols-[0.85fr_1.15fr] lg:gap-x-16">
        <div className="lg:col-start-2 lg:row-start-1 lg:self-end">
          <p className="eyebrow">{k.eyebrow}</p>
          <h2 className="h2 mt-4">{k.title}</h2>
          <p className="lead mt-4">{k.subtitle}</p>
        </div>

        <div className="relative mx-auto mt-10 w-full max-w-sm lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:max-w-none lg:self-center">
          <div className="arch relative aspect-[4/5] overflow-hidden bg-coral-100 shadow-soft">
            <Photo src={images.kidsBrushing.src} alt={images.kidsBrushing.alt[locale]} fill sizes="(min-width: 1024px) 36vw, 92vw" className="object-cover" />
          </div>
          {/* Diploma hrabrosti: mala kartica preko fotografije */}
          <div className="absolute -right-2 -bottom-8 w-52 -rotate-3 rounded-3xl border-2 border-dashed border-coral-200 bg-white p-5 text-center shadow-lift sm:-right-8">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-coral-100 text-coral-600">
              <Award className="h-6 w-6" />
            </span>
            <p className="mt-3 text-lg leading-tight font-extrabold tracking-tight text-ink">{k.diploma.title}</p>
            <p className="mt-1 text-sm text-slate-500">{k.diploma.text}</p>
            <span className="mt-2 flex justify-center gap-0.5" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </span>
          </div>
        </div>

        <div className="mt-16 lg:col-start-2 lg:row-start-2 lg:mt-10 lg:self-start">
          <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {k.items.map((item, i) => {
              const Icon = ICONS[i] ?? Smile;
              return (
                <li key={item.title} className="flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-coral-600 shadow-soft">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-lg font-bold text-ink">{item.title}</span>
                    <span className="mt-1 block text-[15px] leading-relaxed text-slate-600">{item.text}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          {doctor && (
            <Link href={doctor.href} className="group mt-9 inline-flex items-center gap-3.5">
              <DoctorAvatar name={doctor.name} color={doctor.color} photo={doctor.photo} size="md" />
              <span>
                <span className="block text-sm text-slate-600">{k.doctorLead}</span>
                <span className="block font-bold text-ink group-hover:text-brand-700">
                  {doctor.title}, <span className="whitespace-nowrap">{doctor.role}</span>
                </span>
              </span>
            </Link>
          )}
          {/* Recenzija roditelja uz doktorku: običan tekst, bez kartice i zvezdica, da ne nadjača sadržaj */}
          {doctor && (
            <figure className="mt-4 max-w-lg text-[15px] leading-relaxed text-slate-600">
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
          <div className={`${doctor ? "mt-6" : "mt-10"} flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5`}>
            <Link href={`${bookHref}?usluga=prvi-pregled-deteta`} className="btn btn-primary btn-lg">
              <CalendarCheck className="h-5 w-5" /> {k.cta}
            </Link>
            {free && (
              <span className="inline-flex items-center gap-2 text-sm font-bold text-coral-700">
                <Sparkles className="h-4 w-4" /> {k.free}
              </span>
            )}
          </div>
          {more && (
            <Link href={more.href} className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-bold text-brand-700 hover:text-brand-800">
              {more.label} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
