"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Sekcije sa data-reveal. Sve je vidljivo dok posetilac ne počne da skroluje (pa i pretraživači i snimci ekrana vide celu stranu).
 * Na prvi skrol ono što je još ispod ekrana dobija „pending“ (ikonice neiscrtane, koraci ugašeni), a kada uđe u ekran „shown“,
 * pa se ikonice iscrtaju (globals.css). Uz smanjen pokret ništa se ne sakriva.
 */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.reveal = "shown";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    const arm = () => {
      const vh = window.innerHeight;
      for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
        if (el.dataset.reveal) continue;
        // Ono što je već (bar delom) na ekranu ostaje kakvo jeste; sakriva se samo ono ispod donje ivice ekrana
        if (el.getBoundingClientRect().top < vh) {
          el.dataset.reveal = "shown";
        } else {
          el.dataset.reveal = "pending";
          io.observe(el);
        }
      }
    };
    window.addEventListener("scroll", arm, { once: true, passive: true });
    return () => {
      window.removeEventListener("scroll", arm);
      io.disconnect();
    };
  }, [pathname]);
  return null;
}
