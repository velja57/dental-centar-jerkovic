// Logo: zub u zaobljenom kvadratu + "iskrica" (čistoća, blistav osmeh). Privremeno — lako se menja.
export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="dcj-logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4d86ff" />
          <stop offset="1" stopColor="#1a4cd1" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#dcj-logo-g)" />
      <path
        d="M24 13.2C21.6 13.2 20.4 11.5 17.4 11.5 13.5 11.5 10.6 14.6 10.6 19.1c0 3.4 1.2 5.7 2.2 8.4 1 2.7 1.4 6.2 2.1 9.6.5 2.7 1.4 4.4 2.9 4.4 1.7 0 2.2-1.7 2.7-4.4.5-2.7 1-5.8 3.5-5.8s3 3.1 3.5 5.8c.5 2.7 1 4.4 2.7 4.4 1.5 0 2.4-1.7 2.9-4.4.7-3.4 1.1-6.9 2.1-9.6 1-2.7 2.2-5 2.2-8.4 0-4.5-2.9-7.6-6.8-7.6-3 0-4.2 1.7-6.6 1.7z"
        fill="#fff"
      />
      <path d="M37.5 5.5l1.1 2.9 2.9 1.1-2.9 1.1-1.1 2.9-1.1-2.9-2.9-1.1 2.9-1.1z" fill="#c6dbff" />
    </svg>
  );
}

/*
 * Znak + dva reda teksta, složeni po merama fonta Onest (na 1 em: verzal 0,71, akcenat na „ć“ 0,76, ascent 0,97, descent 0,31).
 * - Razmak između redova: od osnovne linije „DENTAL CENTAR“ do vrha slova „J“ ≈ 6,3 px (do akcenta na „ć“ ≈ 5,3 px).
 *   Daju ga leading-none (11 px) gornjeg reda + mt-1 + leading-4 (16 px) donjeg reda.
 * - Leading-4 na „Jerković“ je izabran i zato da prazan prostor ispod osnovne linije bude jednak prostoru iznad verzala
 *   gornjeg reda (≈ 1,3 px). Tako items-center centrira baš blok slova (verzal gore – osnovna linija dole) na sredinu znaka.
 * - Prored razmaknutog verzala ostavlja višak iza poslednjeg slova; -mr-[0.15em] ga skida, pa logo nije širi nego ranije
 *   (zaglavlje je na 1280 px i 360 px popunjeno do kraja).
 * Naziv „Dental Centar“ je deo imena ordinacije (Google profil, natpis), pa se ne prevodi ni na engleskoj verziji.
 */
export function Logo({ light = false }: { light?: boolean }) {
  // U zaglavlju početne (providno preko fotografije) boje se menjaju preko group-data-[over=true]/h
  return (
    <span className="flex items-center gap-3">
      <LogoMark className="size-10.5 shrink-0" />
      <span className="flex flex-col leading-none">
        <span
          className={`-mr-[0.15em] text-[11px] font-medium tracking-[0.15em] uppercase transition-colors ${light ? "text-brand-200" : "text-brand-600 group-data-[over=true]/h:text-white/75"}`}
        >
          Dental Centar
        </span>
        <span className={`mt-1 text-xl leading-4 font-semibold tracking-tight transition-colors ${light ? "text-white" : "text-ink group-data-[over=true]/h:text-white"}`}>
          Jerković
        </span>
      </span>
    </span>
  );
}
