"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { toPublicPath } from "@/lib/i18n";

/**
 * Okvir zaglavlja. Na početnoj, dok je strana na vrhu, zaglavlje je providno preko velike fotografije (data-over="true"),
 * a čim posetilac skroluje ili otvori meni na telefonu, postaje belo kao na ostalim stranama.
 * Putanja ide kroz toPublicPath: server srpsku početnu pravi kao „/sr“, a pregledač je vidi kao „/“. Bez toga je HTML sa
 * servera imao belo zaglavlje, React ga posle učitavanja ne ispravi, pa je bilo belo dok se strana ne skroluje i vrati.
 */
export function HeaderFrame({ homeHref, className, children }: { homeHref: string; className: string; children: ReactNode }) {
  const isHome = toPublicPath(usePathname()) === homeHref;
  const [over, setOver] = useState(isHome);

  useEffect(() => {
    if (!isHome) {
      setOver(false);
      return;
    }
    const update = () => setOver(window.scrollY < 24 && document.body.dataset.menu !== "open");
    update();
    window.addEventListener("scroll", update, { passive: true });
    const mo = new MutationObserver(update);
    mo.observe(document.body, { attributes: true, attributeFilter: ["data-menu"] });
    return () => {
      window.removeEventListener("scroll", update);
      mo.disconnect();
    };
  }, [isHome]);

  return (
    <header data-over={over ? "true" : "false"} className={className}>
      {children}
    </header>
  );
}
