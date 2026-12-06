"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Dugmad na vrhu početne. Dok su na ekranu, traka na dnu telefona (iste dve radnje) je sklonjena;
 * pojavljuje se čim dugmad izađu sa ekrana. Stanje je u data-hero-cta, a pravilo u globals.css.
 */
export function HeroCta({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} data-hero-cta={visible ? "visible" : "hidden"} className={className}>
      {children}
    </div>
  );
}
