"use client";

import { useState } from "react";

/*
 * Nijanse po VITA ključu boja. Boje su približne, ekranske (Lab vrednosti ključa, malo posvetljene za tamnu pozadinu):
 * služe da posetilac prepozna svoju nijansu, a ne kao merenje. Svaki zub ide od svetlije ivice ka toplijem vratu, kao pravi zub.
 */
const SHADES = [
  { code: "A2", light: "#f5e3c3", base: "#e5d2b1", neck: "#cdb58d" },
  { code: "A3", light: "#f1dbb7", base: "#e1caa4", neck: "#c9ae81" },
  { code: "A3.5", light: "#ecd1a7", base: "#dcc095", neck: "#c4a472" },
  { code: "A4", light: "#e5c79b", base: "#d5b688", neck: "#bc9b65" },
  { code: "C4", light: "#cfbca0", base: "#bfac8f", neck: "#a8906c" },
] as const;

const TOOTH =
  "M12 6.4c-1.2-.8-2.3-1.2-3.5-1.2-2.2 0-3.7 1.7-3.7 4.1 0 1.6.6 2.7 1 4.1.4 1.4.6 3 1 4.5.3 1 .7 1.6 1.4 1.6.8 0 1.1-.8 1.3-1.9.3-1.4.6-2.8 1.5-2.8s1.2 1.4 1.5 2.8c.2 1.1.5 1.9 1.3 1.9.7 0 1.1-.6 1.4-1.6.4-1.5.6-3.1 1-4.5.4-1.4 1-2.5 1-4.1 0-2.4-1.5-4.1-3.7-4.1-1.2 0-2.3.4-3.5 1.2z";

/** Izbor nijanse zuba: informativan (ne menja fotografiju i ne obećava rezultat), opis izabrane nijanse se čita naglas. */
export function ShadePicker({ legend, items, note, initial = "A3.5" }: { legend: string; items: Record<string, string>; note: string; initial?: string }) {
  const [code, setCode] = useState(initial);
  return (
    <fieldset>
      <legend className="text-[15px] font-medium text-white">{legend}</legend>
      <div className="mt-3 grid grid-cols-5 gap-2 sm:flex sm:gap-3">
        {SHADES.map((s) => {
          const id = `nijansa-${s.code.replace(".", "")}`;
          return (
            <label
              key={s.code}
              className="group relative flex cursor-pointer flex-col items-center gap-1 rounded-2xl bg-white/[0.03] px-1 pt-2.5 pb-2 ring-1 ring-white/12 transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:ring-white/30 has-checked:bg-white/10 has-checked:ring-2 has-checked:ring-white/80 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-300 sm:w-16"
            >
              <input type="radio" name="nijansa-zuba" value={s.code} checked={code === s.code} onChange={() => setCode(s.code)} className="sr-only" />
              <svg
                viewBox="4 4 16 17"
                aria-hidden="true"
                className="h-7 w-7 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-has-checked:scale-115"
              >
                <defs>
                  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={s.light} />
                    <stop offset="0.5" stopColor={s.base} />
                    <stop offset="1" stopColor={s.neck} />
                  </linearGradient>
                </defs>
                <path d={TOOTH} fill={`url(#${id})`} stroke="rgb(13 27 51 / 0.25)" strokeWidth={0.5} />
                <path d="M7.4 9.2c.2-1.2.9-1.9 2-2.1" fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={0.9} strokeLinecap="round" />
              </svg>
              <span className="text-sm leading-4 font-medium text-white/65 tabular-nums transition group-has-checked:text-white">{s.code}</span>
            </label>
          );
        })}
      </div>
      {/* Opis izabrane nijanse i napomena u jednom pasusu (najviše dva reda na računaru); najavljuje se samo novi opis */}
      <p aria-live="polite" className="mt-3 min-h-[3em] max-w-xl text-[15px] leading-normal text-white/55">
        <span key={code} className="wh-msg text-white/80">
          <strong className="font-semibold text-white">{code}</strong> · {items[code]}
        </span>{" "}
        {note}
      </p>
    </fieldset>
  );
}
