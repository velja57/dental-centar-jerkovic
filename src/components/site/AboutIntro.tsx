"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Photo } from "./Photo";

type Pic = { src: string; alt: string };

/**
 * „O nama“: velika rečenica čije reči dobijaju boju redom dok posetilac skroluje, sa dve nakrivljene fotografije
 * koje se ispravljaju kako rečenica napreduje. Bez JavaScript-a i uz smanjen pokret rečenica je odmah cela obojena.
 */
export function AboutIntro({ text, left, right, children }: { text: string; left: Pic; right: Pic; children?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  // Jednoslovne reči („i“, „u“, „a“…) idu u isti red sa sledećom rečju
  const words = text.replace(/(^|\s)([iuaskvoIUASKVO])\s/g, "$1$2\u00a0").split(" ");

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-w]"));
    let raf = 0;
    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 kada vrh rečenice uđe u donji deo ekrana, 1 kada je rečenica otprilike na sredini ekrana (dok se čita)
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.35 + r.height * 0.25)));
      const lit = Math.round(p * spans.length);
      spans.forEach((s, i) => s.toggleAttribute("data-lit", i < lit));
      el.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    // Rečenica je cela obojena dok posetilac ne počne da skroluje; efekat se uključuje samo ako je tada još ispod ekrana
    const arm = () => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
      el.dataset.scroll = "on";
      paint();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    };
    window.addEventListener("scroll", arm, { once: true, passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", arm);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={root} className="group/about relative" style={{ ["--p" as string]: 1 }}>
      {/* Fotografije: na telefonu u redu iznad rečenice, na računaru levo i desno od nje */}
      <div className="mb-10 flex justify-center gap-4 lg:mb-0" aria-hidden="false">
        <figure
          className="relative h-28 w-36 shrink-0 overflow-hidden rounded-2xl shadow-lift sm:h-36 sm:w-48 lg:absolute lg:top-6 lg:left-0 lg:h-40 lg:w-52"
          style={{ transform: "rotate(calc(-10deg + var(--p) * 6deg)) translateY(calc((1 - var(--p)) * 24px))" }}
        >
          <Photo src={left.src} alt={left.alt} fill sizes="208px" className="object-cover" />
        </figure>
        <figure
          className="relative h-28 w-36 shrink-0 overflow-hidden rounded-2xl shadow-lift sm:h-36 sm:w-48 lg:absolute lg:top-6 lg:right-0 lg:h-40 lg:w-52"
          style={{ transform: "rotate(calc(9deg - var(--p) * 5deg)) translateY(calc((1 - var(--p)) * -18px))" }}
        >
          <Photo src={right.src} alt={right.alt} fill sizes="208px" className="object-cover" />
        </figure>
      </div>
      <h2 className="scroll-words mx-auto max-w-[46rem] text-center text-[1.6rem] leading-[1.28] font-medium tracking-[-0.02em] text-balance text-ink sm:text-[2.05rem] lg:max-w-[40rem] lg:text-[2.25rem] xl:max-w-[44rem]">
        {words.map((w, i) => (
          <span key={i} data-w="">
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </h2>
      {children}
    </div>
  );
}
