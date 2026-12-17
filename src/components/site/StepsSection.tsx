import type { CSSProperties } from "react";
import Link from "next/link";
import { CalendarCheck } from "@/components/site/icons";
import { images } from "@/content/images";
import { fill, type Dict } from "@/lib/dictionaries";
import { Photo } from "./Photo";
import { StepsTrack } from "./StepsTrack";

type StepIconName = "service" | "calendar" | "confirm";

// Ikonica uz svaki korak (redom kao t.home.steps.items)
const STEP_ICONS: StepIconName[] = ["service", "calendar", "confirm"];

function P({ d, className }: { d: string; className?: string }) {
  return <path d={d} pathLength={1} className={className} />;
}

/*
 * Sopstvene ikonice koraka (mreža 48×48, linija oko 1,5 px na ekranu). Sve linije imaju pathLength=1, pa se iscrtaju
 * kada put stigne do koraka. Delovi sa klasom stp-cut su ispunjeni bojom kružića i pokrivaju liniju ispod sebe
 * (strelica miša preko zuba, značka doktora preko ugla kalendara).
 */
function StepIcon({ name }: { name: StepIconName }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className="stp-ico"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {/* Izaberite uslugu: zub i strelica miša koja ga bira */}
      {name === "service" && (
        <>
          <P d="M18.5 9.99c-1.56-1.14-3.06-1.68-4.74-1.68-3 0-5.04 2.28-5.04 5.52 0 2.1.78 3.66 1.38 5.52.6 1.92.78 4.14 1.32 6.06.36 1.32.96 2.1 1.8 2.1 1.14 0 1.5-1.08 1.8-2.58.36-1.86.84-3.84 2.34-3.84s1.98 1.98 2.34 3.84c.3 1.5.66 2.58 1.8 2.58.84 0 1.44-.78 1.8-2.1.54-1.92.72-4.14 1.32-6.06.6-1.86 1.38-3.42 1.38-5.52 0-3.24-2.04-5.52-5.04-5.52-1.68 0-3.18.54-4.74 1.68z" />
          <P className="stp-cut" d="M24.5 23.5l14 5.8-6.7 2.5-2.5 6.7z" />
        </>
      )}

      {/* Izaberite dan i doktora: kalendar sa zaokruženim danom i značka doktora */}
      {name === "calendar" && (
        <>
          <P d="M10 9h20a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V14a5 5 0 0 1 5-5z" />
          <P d="M5 16.5h30" />
          <P d="M12.5 5.5v7" />
          <P d="M27.5 5.5v7" />
          <P d="M12 23h.01" />
          <P d="M20 23h.01" />
          <P d="M28 23h.01" />
          <P d="M12 30.5h.01" />
          <circle cx="20" cy="30.5" r="3.4" pathLength={1} />
          <circle className="stp-cut" cx="36" cy="36" r="7.5" pathLength={1} />
          <circle cx="36" cy="33.6" r="2.2" pathLength={1} />
          <P d="M32.2 40.3a3.9 3.9 0 0 1 7.6 0" />
        </>
      )}

      {/* Potvrdite i dođite: telefon sa potvrdom i znakom da je poruka stigla */}
      {name === "confirm" && (
        <>
          <P d="M13.5 4.5h11a5 5 0 0 1 5 5v29a5 5 0 0 1-5 5h-11a5 5 0 0 1-5-5v-29a5 5 0 0 1 5-5z" />
          <P d="M17 9h4" />
          <P d="M17 39h4" />
          <circle cx="19" cy="23" r="6.5" pathLength={1} />
          <P d="M16.1 23.3l2 2 4-4.2" />
          <P d="M33.7 19c1.6 2.2 1.6 5.8 0 8" />
          <P d="M37.5 16c3 4 3 10 0 14" />
        </>
      )}

    </svg>
  );
}

// Iskrica (četiri kraka) koja zatreperi preko osmeha
function Spark({ className, style }: { className: string; style: CSSProperties }) {
  return (
    <span aria-hidden="true" className={`stp-spark ${className}`} style={style}>
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1.5c.7 5.6 4.9 9.8 10.5 10.5-5.6.7-9.8 4.9-10.5 10.5C11.3 16.9 7.1 12.7 1.5 12 7.1 11.3 11.3 7.1 12 1.5z" />
      </svg>
    </span>
  );
}

/**
 * „Vaš put do osmeha u 3 laka koraka“ na početnoj, odmah iznad čestih pitanja. Tri mala koraka i plava kartica na kraju puta
 * sa dugmetom za zakazivanje, povezani linijom: na računaru u jednom redu, na telefonu jedan ispod drugog (linija ide niz
 * kružiće levo). Kada sekcija uđe u ekran, koraci se pale redom i linija stiže do dugmeta za zakazivanje (StepsTrack).
 */
export function StepsSection({ t, bookHref }: { t: Dict; bookHref: string }) {
  const s = t.home.steps;
  return (
    <section id="koraci" aria-labelledby="koraci-naslov" className="bg-sand-50 pt-16 pb-7 md:py-20">
      <div className="container-page">
        <div className="max-w-2xl lg:mx-auto lg:text-center">
          <h2 id="koraci-naslov" className="h2">
            {s.titleA} <span className="accent block">{s.titleB}</span>
          </h2>
          <p className="lead mt-4">{s.subtitle}</p>
        </div>

        <StepsTrack className="stp mt-8 grid sm:mt-10 lg:grid-cols-4">
          {s.items.map((step, i) => (
            <li
              key={step.title}
              className={`relative flex items-start gap-3.5 rounded-[1.5rem] bg-white ring-1 ring-slate-900/5 lg:flex-col lg:gap-5 ${i === s.items.length - 1 ? "stp-last" : ""}`}
              style={{ "--i": i } as CSSProperties}
            >
              <span aria-hidden="true" className="stp-link">
                <span />
              </span>
              <span aria-hidden="true" className="stp-node">
                <StepIcon name={STEP_ICONS[i] ?? "service"} />
                <span className="stp-num">{i + 1}</span>
              </span>
              <div className="stp-body min-w-0 max-lg:pt-2.5">
                <h3 className="text-[17px] leading-snug font-semibold text-ink lg:text-lg">
                  <span className="sr-only">{fill(s.step, { n: i + 1 })}: </span>
                  {step.title}
                </h3>
                <p className="mt-1 text-[15px] leading-[1.55] text-pretty text-slate-600 lg:mt-1.5">{step.text}</p>
              </div>
            </li>
          ))}

          {/* Kraj puta: fotografija osmeha preko vrha kartice (linija ulazi pravo u nju) i zakazivanje.
              Telefon je već u zaglavlju, a na telefonu u traci na dnu ekrana. */}
          <li className="stp-goal relative flex flex-col overflow-hidden rounded-[1.5rem] bg-brand-700 text-white" style={{ "--i": s.items.length } as CSSProperties}>
            <div className="stp-shot">
              <Photo src={images.goalSmile.src} alt="" fill sizes="(min-width: 1024px) 22vw, (min-width: 640px) 36rem, 92vw" className="object-cover object-[50%_30%]" />
              <span aria-hidden="true" className="stp-glint" />
              <Spark className="h-5 w-5" style={{ left: "17%", top: "17%" }} />
              <Spark className="stp-spark-late h-4 w-4" style={{ left: "72%", top: "13%" }} />
              <Spark className="stp-spark-later h-3 w-3" style={{ left: "50%", top: "74%" }} />
            </div>
            <div className="stp-body stp-goal-body flex flex-1 flex-col">
              <h3 className="text-[17px] leading-snug font-semibold lg:text-lg">{s.goal}</h3>
              <div className="mt-3 lg:mt-auto lg:pt-3">
                {/* Od 1024 do 1536 px kartica je uska: bez ikonice, a na najužoj natpis ide u dva reda */}
                <Link
                  href={`${bookHref}?usluga=prvi-pregled`}
                  data-track="booking_cta_click"
                  className="stp-cta btn w-full bg-white py-3 text-center leading-snug text-balance whitespace-normal text-brand-700 hover:bg-brand-50"
                >
                  <CalendarCheck className="h-5 w-5 shrink-0 lg:max-2xl:hidden" /> {s.cta}
                </Link>
              </div>
            </div>
          </li>
        </StepsTrack>
      </div>
    </section>
  );
}
