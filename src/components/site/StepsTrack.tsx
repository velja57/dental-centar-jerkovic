"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Koliko traje ceo put: poslednja kartica kreće posle 2,55 s, a njene iskrice i dugme završe oko 2 s kasnije
const PLAY_MS = 4800;

/**
 * Lista „3 laka koraka“. Ceo put je vidljiv i završen dok posetilac ne počne da skroluje (kao RevealObserver: pretraživači
 * i snimci ekrana vide sve). Na prvi skrol, ako je lista još ispod ekrana, dobija data-steps="pending" (koraci ugašeni),
 * a kada se većim delom pojavi na ekranu „play“: koraci se pale redom i linija ide od prvog do zakazivanja (globals.css, .stp).
 * Posle toga „done“, pa odsjaj na fotografiji osmeha može da se ponovi na prelaz mišem. Uz smanjen pokret ništa se ne gasi.
 */
export function StepsTrack({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let io: IntersectionObserver | undefined;
    let done: number | undefined;

    const arm = () => {
      if (el.dataset.steps || el.getBoundingClientRect().top < window.innerHeight) return;
      el.dataset.steps = "pending";
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            // Kreće kada se vidi veći deo liste (ili pola ekrana, ako je lista viša od ekrana)
            const seen = e.intersectionRatio >= 0.55 || e.intersectionRect.height >= window.innerHeight * 0.5;
            if (!seen) continue;
            el.dataset.steps = "play";
            io?.disconnect();
            done = window.setTimeout(() => (el.dataset.steps = "done"), PLAY_MS);
          }
        },
        { threshold: [0, 0.25, 0.4, 0.55, 0.7, 1] },
      );
      io.observe(el);
    };

    window.addEventListener("scroll", arm, { once: true, passive: true });
    return () => {
      window.removeEventListener("scroll", arm);
      io?.disconnect();
      window.clearTimeout(done);
    };
  }, []);

  return (
    <ol ref={ref} className={className}>
      {children}
    </ol>
  );
}
