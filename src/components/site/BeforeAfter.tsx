"use client";

import { useState } from "react";
import { Camera, MoveHorizontal } from "@/components/site/icons";
import { Photo } from "./Photo";

type Img = { src: string; alt: string };

/**
 * Poređenje „pre i posle“: linija se prevlači prstom ili mišem (ispod je pravi range input,
 * pa radi i tastaturom i čitačem ekrana). Bez fotografija prikazuje neutralan primer izgleda.
 */
export function BeforeAfter({ before, after, labels, ariaLabel }: { before?: Img; after?: Img; labels: { before: string; after: string }; ariaLabel: string }) {
  const [pos, setPos] = useState(50);
  return (
    // Klizač je nevidljiv, pa okvir fokusa sa tastature crta ceo kadar
    <div className="relative aspect-[4/3] touch-pan-y overflow-hidden rounded-[1.5rem] bg-sand-100 select-none has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-400">
      {/* POSLE (ceo kadar) */}
      <div className="absolute inset-0">
        {after ? (
          <Photo src={after.src} alt={after.alt} fill sizes="(min-width: 768px) 33vw, 92vw" className="object-cover" />
        ) : (
          <div className="relative h-full bg-gradient-to-br from-brand-50 to-brand-100">
            <Camera className="absolute top-1/2 left-3/4 h-9 w-9 -translate-x-1/2 -translate-y-1/2 text-brand-700/30" />
          </div>
        )}
      </div>
      {/* PRE (odsečeno do linije) */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {before ? (
          <Photo src={before.src} alt={before.alt} fill sizes="(min-width: 768px) 33vw, 92vw" className="object-cover" />
        ) : (
          <div className="relative h-full bg-gradient-to-br from-sand-200 to-sand-100">
            <Camera className="absolute top-1/2 left-1/4 h-9 w-9 -translate-x-1/2 -translate-y-1/2 text-slate-500/30" />
          </div>
        )}
      </div>
      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-ink/70 px-3 py-1 text-xs font-bold tracking-wide text-white uppercase">{labels.before}</span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-brand-700 px-3 py-1 text-xs font-bold tracking-wide text-white uppercase">{labels.after}</span>
      {/* Linija i ručica */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.06)]" style={{ left: `${pos}%` }}>
        <span className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-700 shadow-lift">
          <MoveHorizontal className="h-5 w-5" />
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={ariaLabel}
        className="absolute inset-0 h-full w-full cursor-ew-resize appearance-none opacity-0"
      />
    </div>
  );
}
