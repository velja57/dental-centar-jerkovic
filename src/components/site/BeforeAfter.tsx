"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Photo } from "./Photo";

type Img = { src: string; alt: string };

/**
 * Poređenje „pre i posle“: dve fotografije istog kadra, „pre“ je odsečena do linije.
 * - Miš: klik ili prevlačenje bilo gde po fotografiji. Prst: prevlačenje levo-desno (vertikalni skrol strane ostaje slobodan),
 *   a dodir bez pomeranja premešta liniju na to mesto.
 * - Tastatura i čitač ekrana: pravi <input type="range"> (strelice, Home/End, PageUp/PageDown).
 * Položaj se upisuje direktno u CSS promenljivu --ba (globals.css), pa prevlačenje ne pokreće React iscrtavanje.
 * Kada kadar prvi put uđe u ekran, linija se jednom kratko pomeri levo-desno (nagoveštaj), osim uz smanjen pokret.
 */
export function BeforeAfter({
  before,
  after,
  labels,
  sizes,
  badge,
  className = "relative aspect-[4/3]",
  imgClassName = "object-cover",
}: {
  before: Img;
  after: Img;
  /** value: tekst za čitač ekrana, {pos} se menja procentom */
  labels: { before: string; after: string; drag: string; value: string; hint: string };
  sizes: string;
  badge?: ReactNode;
  /** Položaj i veličina kadra (podrazumevano relative 4:3; u sekciji izbeljivanja absolute inset-0) */
  className?: string;
  imgClassName?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; on: boolean } | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        if (!("used" in el.dataset)) el.dataset.nudge = "";
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /** Prvi dodir: prekida nagoveštaj i sklanja natpis „Povucite ručicu“ */
  function markUsed() {
    const el = root.current;
    if (!el) return;
    delete el.dataset.nudge;
    el.dataset.used = "";
  }

  function setPos(value: number) {
    const p = Math.min(100, Math.max(0, value));
    root.current?.style.setProperty("--ba", p.toFixed(2));
    const input = range.current;
    if (input) {
      input.value = String(Math.round(p));
      input.setAttribute("aria-valuetext", labels.value.replace("{pos}", String(Math.round(p))));
    }
  }

  function fromPointer(clientX: number) {
    const r = root.current?.getBoundingClientRect();
    if (r && r.width > 0) setPos(((clientX - r.left) / r.width) * 100);
  }

  /** Pokret ostaje naš i kada prst ili miš izađu iz kadra; ako pregledač to odbije, prevlačenje ipak radi unutar kadra */
  function capture(el: HTMLElement, id: number) {
    try {
      el.setPointerCapture(id);
    } catch {}
  }

  return (
    <div
      ref={root}
      className={`ba cursor-ew-resize touch-pan-y overflow-hidden bg-brand-900 select-none ${className}`}
      style={{ "--ba": 50 } as CSSProperties}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        const mouse = e.pointerType !== "touch";
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, on: mouse };
        if (mouse) {
          e.preventDefault();
          capture(e.currentTarget, e.pointerId);
          markUsed();
          fromPointer(e.clientX);
        }
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        if (!d.on) {
          // Prst: tek kada je jasno da je pokret vodoravan; uspravan pokret je skrol strane
          const dx = Math.abs(e.clientX - d.x);
          const dy = Math.abs(e.clientY - d.y);
          if (dx < 6 && dy < 6) return;
          if (dy > dx) {
            drag.current = null;
            return;
          }
          d.on = true;
          capture(e.currentTarget, e.pointerId);
          markUsed();
        }
        fromPointer(e.clientX);
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        drag.current = null;
        if (d && !d.on && d.id === e.pointerId) {
          markUsed();
          fromPointer(e.clientX);
        }
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
    >
      {/* POSLE: ceo kadar */}
      <Photo src={after.src} alt={after.alt} fill sizes={sizes} draggable={false} className={imgClassName} />
      <span className="ba-label pointer-events-none absolute top-4 right-4 sm:top-5 sm:right-5">{labels.after}</span>

      {/* PRE: odsečena do linije; natpis „Pre“ je u istom sloju, pa nestaje zajedno sa fotografijom */}
      <div className="ba-before absolute inset-0">
        <Photo src={before.src} alt={before.alt} fill sizes={sizes} draggable={false} className={imgClassName} />
        <span className="ba-label pointer-events-none absolute top-4 left-4 sm:top-5 sm:left-5">{labels.before}</span>
      </div>

      {/* Linija i ručica */}
      <div aria-hidden="true" className="ba-line pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(13_27_51/0.08)]">
        <span className="ba-handle absolute top-1/2 left-1/2 -mt-7 -ml-7 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white ring-4 ring-white/35 shadow-[0_12px_30px_-8px_rgb(13_27_51/0.55)]">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
            <path d="M9.5 7 4.5 12l5 5" />
            <path d="M14.5 7l5 5-5 5" />
          </svg>
        </span>
      </div>
      <span aria-hidden="true" className="ba-hint pointer-events-none absolute top-1/2 mt-11 -translate-x-1/2 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap text-ink shadow-soft">
        {labels.hint}
      </span>

      {/* Oznaka kadra (npr. „Ilustracija, nije fotografija pacijenta“): uvek iznad linije, da se uvek pročita cela */}
      {badge && <div className="pointer-events-none absolute right-4 bottom-4 left-4 z-10 sm:bottom-5 sm:left-5">{badge}</div>}

      <input
        ref={range}
        type="range"
        min={0}
        max={100}
        step={1}
        defaultValue={50}
        aria-label={labels.drag}
        aria-valuetext={labels.value.replace("{pos}", "50")}
        onChange={(e) => {
          markUsed();
          setPos(Number(e.currentTarget.value));
        }}
        className="sr-only"
      />
    </div>
  );
}
