"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { AnimationItem } from "lottie-web";
import { ArrowRight, Tooth } from "@/components/site/icons";

const LAST = 120;

/**
 * Zubić koji prati posetioca kroz sajt (Lottie, public/lottie/zubic.json; pravi ga scripts/lottie-zubic.mjs).
 * Kadar animacije prati koliko je strana skrolovana: na vrhu je zubić zamućen, dok se skroluje četkica ga pere,
 * a na dnu strane se široko osmehne i zablista. Ujedno je dugme „nazad na vrh“.
 * Plejer (lottie_light, ~45 KB gzip) i animacija se učitavaju tek na prvi skrol, pa ne usporavaju otvaranje strane.
 * Uz „smanjen pokret“ u sistemu: stoji poslednji, nasmejani kadar, bez praćenja skrola.
 */
export function ToothBuddy({ label }: { label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const anim = useRef<AnimationItem | null>(null);
  const [shown, setShown] = useState(false);
  const [ready, setReady] = useState(false);
  const update = useRef<() => void>(() => {});
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let target = 0;
    let current = -1;
    let raf = 0;
    let loading = false;
    let dead = false;

    const progress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
    };

    const paint = () => {
      raf = 0;
      const a = anim.current;
      if (!a) return;
      if (reduce) {
        a.goToAndStop(LAST, true);
        return;
      }
      current = current < 0 ? target : current + (target - current) * 0.14;
      if (Math.abs(target - current) < 0.05) current = target;
      a.goToAndStop(current, true);
      if (current !== target) raf = requestAnimationFrame(paint);
    };

    const load = async () => {
      if (loading) return;
      loading = true;
      const [{ default: lottie }, data] = await Promise.all([
        import("lottie-web/build/player/lottie_light"),
        fetch("/lottie/zubic.json").then((r) => r.json()),
      ]);
      if (dead || !box.current) return;
      const a = lottie.loadAnimation({
        container: box.current,
        renderer: "svg",
        loop: false,
        autoplay: false,
        animationData: data,
        rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
      });
      a.addEventListener("DOMLoaded", () => {
        anim.current = a;
        setReady(true);
        paint();
      });
    };

    const onScroll = () => {
      setShown(window.scrollY > Math.min(window.innerHeight * 0.6, 520));
      target = progress() * LAST;
      if (!loading && window.scrollY > 0) load();
      if (!raf) raf = requestAnimationFrame(paint);
    };

    update.current = onScroll;
    const first = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      dead = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(first);
      if (raf) cancelAnimationFrame(raf);
      anim.current?.destroy();
      anim.current = null;
    };
  }, []);

  // Nova stranica ima drugu visinu: preračunaj gde je posetilac (skrol na vrh ne mora da okine događaj)
  useEffect(() => {
    const id = requestAnimationFrame(() => update.current());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.querySelector<HTMLElement>("header a")?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label={label}
      aria-hidden={!shown}
      tabIndex={shown ? 0 : -1}
      data-area="dock"
      data-shown={shown}
      className="group fixed bottom-[calc(78px+env(safe-area-inset-bottom))] left-3 z-40 h-13 w-13 rounded-full bg-white shadow-lift ring-1 ring-slate-900/5 transition duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] data-[shown=false]:pointer-events-none data-[shown=false]:invisible data-[shown=false]:translate-y-4 data-[shown=false]:opacity-0 hover:-translate-y-1 hover:ring-brand-200 motion-reduce:transition-none md:bottom-6 md:left-6 md:h-16 md:w-16"
    >
      {/* Animacija je veća od kruga: četkica i pena izlaze preko ivice */}
      <span
        ref={box}
        aria-hidden
        className="pointer-events-none absolute -inset-x-2.5 -top-4.5 -bottom-1 md:-inset-x-3.5 md:-top-5.5"
      />
      {!ready && <Tooth className="absolute inset-0 m-auto h-7 w-7 text-brand-700 md:h-8 md:w-8" strokeWidth={1.75} />}
      <span
        aria-hidden
        className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white ring-2 ring-white transition-transform duration-300 group-hover:-translate-y-0.5"
      >
        <ArrowRight className="h-3 w-3 -rotate-90" strokeWidth={2} />
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-full ml-3 hidden -translate-y-1/2 translate-x-1 rounded-full bg-ink px-3 py-1.5 text-sm font-medium whitespace-nowrap text-white opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 md:block"
      >
        {label}
      </span>
    </button>
  );
}
