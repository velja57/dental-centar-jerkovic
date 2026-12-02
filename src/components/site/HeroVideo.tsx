"use client";

import { useEffect, useRef } from "react";

/**
 * Kratak video ordinacije u hero delu (bez zvuka, u petlji). Ko je u podešavanjima telefona
 * isključio animacije, vidi samo naslovnu sliku (poster). Dok se video učitava, vidi se poster.
 */
export function HeroVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      v.removeAttribute("autoplay");
    }
  }, []);
  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
    />
  );
}
