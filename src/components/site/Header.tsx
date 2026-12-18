import Link from "next/link";
import { Phone, UserRound } from "@/components/site/icons";
import { clinic, telLink, waLink } from "@/content/clinic";
import type { Dict } from "@/lib/dictionaries";
import { href, type Locale } from "@/lib/i18n";
import { HeaderFrame } from "./HeaderFrame";
import { Logo } from "./Logo";
import { LangSwitch, MobileNav, NavLinks } from "./NavClient";

export function Header({ locale, t }: { locale: Locale; t: Dict }) {
  const homeHref = href(locale, "home");
  const items = [
    { href: homeHref, label: t.nav.home },
    { href: href(locale, "services"), label: t.nav.services },
    { href: href(locale, "prices"), label: t.nav.prices },
    { href: href(locale, "team"), label: t.nav.team },
    { href: href(locale, "contact"), label: t.nav.contact },
  ];
  const bookHref = href(locale, "booking");

  // Zamućenje je na ::before sloju, ne na samom zaglavlju: backdrop-filter na <header> postaje okvir za „fixed“
  // meni na telefonu, pa se meni otvarao kao uska traka visine zaglavlja umesto preko celog ekrana.
  // Na početnoj je zaglavlje providno preko fotografije dok je strana na vrhu (HeaderFrame, group-data-[over=true]/h).
  return (
    <HeaderFrame
      homeHref={homeHref}
      className="group/h sticky top-0 z-50 border-b border-slate-200/70 transition-[border-color] duration-300 before:absolute before:inset-0 before:-z-10 before:bg-white/85 before:backdrop-blur-md before:transition-opacity before:duration-300 supports-[backdrop-filter]:before:bg-white/80"
    >
      <div className="container-page flex h-[68px] items-center justify-between gap-4 max-[360px]:gap-2">
        <Link href={homeHref} aria-label={`${clinic.name}, ${t.nav.home}`} className="shrink-0">
          <Logo />
        </Link>
        {/* Na računaru bez „Početna“: logo već vodi na početnu (u meniju na telefonu ostaje) */}
        <NavLinks items={items.slice(1)} homeHref={homeHref} label={t.nav.mainNav} />
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href={href(locale, "account")}
            aria-label={locale === "sr" ? "Moj nalog" : "My account"}
            title={locale === "sr" ? "Moj nalog" : "My account"}
            className="hidden size-10 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-50 hover:text-brand-700 group-data-[over=true]/h:text-white/85 group-data-[over=true]/h:hover:bg-white/10 group-data-[over=true]/h:hover:text-white md:flex"
          >
            <UserRound className="h-5 w-5" />
          </Link>
          <LangSwitch locale={locale} label={t.nav.language} />
          <a href={telLink} className="hidden items-center gap-2 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:text-brand-700 group-data-[over=true]/h:text-white group-data-[over=true]/h:hover:text-white/80 xl:flex">
            <Phone className="h-4 w-4 text-brand-600 group-data-[over=true]/h:text-white" />
            {clinic.phoneDisplay}
          </a>
          <Link href={bookHref} className="btn btn-primary hidden whitespace-nowrap sm:inline-flex">
            {t.nav.book}
          </Link>
          <MobileNav
            items={items}
            homeHref={homeHref}
            bookHref={bookHref}
            phone={clinic.phoneDisplay}
            telHref={telLink}
            waHref={waLink(t.wa.greeting)}
            labels={{ menu: t.nav.menu, close: t.nav.close, book: t.nav.book, call: t.nav.call, whatsapp: t.floating.whatsapp }}
            account={{ href: href(locale, "account"), label: locale === "sr" ? "Moj nalog (Klub Osmeh)" : "My account (Smile Club)" }}
          />
        </div>
      </div>
    </HeaderFrame>
  );
}
