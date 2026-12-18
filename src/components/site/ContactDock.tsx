import Link from "next/link";
import { CalendarCheck, Phone } from "@/components/site/icons";
import { telLink, viberLink, waLink } from "@/content/clinic";
import type { Dict } from "@/lib/dictionaries";
import { href, type Locale } from "@/lib/i18n";
import { ViberIcon, WhatsAppIcon } from "./BrandIcons";

/** Od 1280 px: plutajuća WhatsApp/Viber dugmad (tek tu su van sadržaja). Telefon i tablet: traka na dnu ekrana (Pozovite · Zakažite pregled). */
export function ContactDock({ locale, t }: { locale: Locale; t: Dict }) {
  return (
    <>
      <div data-area="dock" data-dock="desktop" className="fixed right-5 bottom-5 z-40 hidden flex-col gap-3 xl:flex">
        <a
          href={viberLink}
          aria-label={t.floating.viber}
          title={t.floating.viber}
          className="flex h-13 w-13 items-center justify-center rounded-full bg-[#7360F2] text-white shadow-lift transition hover:scale-105"
        >
          <ViberIcon className="h-6 w-6" />
        </a>
        <a
          href={waLink(t.wa.greeting)}
          target="_blank"
          rel="noopener"
          aria-label={t.floating.whatsapp}
          title={t.floating.whatsapp}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift transition hover:scale-105"
        >
          <WhatsAppIcon className="h-7 w-7" />
        </a>
      </div>

      {/* Samo dve radnje (poziv i zakazivanje); WhatsApp i Viber su u meniju, u delu „Kontakt“ i na stranici Kontakt.
          Na početnoj se pojavljuje kada dugmad sa vrha izađu sa ekrana, a na zakazivanju ostaje samo poziv (globals.css).
          Levo je mesto za zubić „nazad na vrh“ (ToothBuddy, 42 px), da ne pluta preko teksta; ispod 340 px zubića nema. */}
      <div data-area="dock" data-dock="mobile" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pt-2 pr-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-15.5 backdrop-blur max-[340px]:pl-3 xl:hidden">
        <div className="flex gap-2">
          <a href={telLink} className="btn btn-outline flex-[1] px-2 py-2.5 text-sm">
            <Phone className="h-4 w-4" />
            {t.nav.call}
          </a>
          <Link href={href(locale, "booking")} data-dock-book="" className="btn btn-primary flex-[1.5] px-2 py-2.5 text-sm">
            <CalendarCheck className="h-4 w-4" />
            {t.nav.book}
          </Link>
        </div>
      </div>
    </>
  );
}
