import type { SitePhoto } from "@/content/images";

/*
 * Porodična fotografija u vrhu početne strane (Unsplash, original 3840×2160).
 * Na svakom ekranu ide poseban isečak, da lica (tata, dečak, mama) nikad ne budu ispod naslova
 * i da pregledač učita tačno onoliko piksela koliko se vidi:
 *  - telefon: uzak kadar oko sva tri lica, iznad teksta;
 *  - tablet i manji laptop: cela fotografija, iznad teksta;
 *  - računar (od 1280 px): fotografija desno od teksta, lica prislonjena uz desnu ivicu.
 * Lica su u originalu otprilike x 1086–2541, y 240–1065. Naslov na telefonu i tabletu počinje
 * ispod brade (padding u page.tsx računa se iz istih brojeva), pa uz novu fotografiju treba
 * ponovo odrediti isečke i taj padding.
 */
const CROPS = {
  phone: { rect: "838,0,1950,1560", widths: [640, 828, 1080, 1290, 1600, 1950] },
  tablet: { rect: "", widths: [828, 1080, 1366, 1640, 2048, 2560, 3072] },
  desktop: { rect: "0,0,2700,2160", widths: [1080, 1366, 1600, 2048, 2400, 2700] },
};
const QUALITY = 80;

function srcSet(src: string, { rect, widths }: { rect: string; widths: number[] }) {
  return widths
    .map((w) => `${src}?${rect ? `rect=${rect}&` : ""}auto=format&fit=crop&w=${w}&q=${QUALITY} ${w}w`)
    .join(", ");
}

export function HeroPhoto({ photo, alt }: { photo: SitePhoto; alt: string }) {
  const phone = srcSet(photo.src, CROPS.phone);
  return (
    <picture>
      <source media="(min-width: 1280px)" srcSet={srcSet(photo.src, CROPS.desktop)} sizes="72vw" />
      <source media="(min-width: 640px)" srcSet={srcSet(photo.src, CROPS.tablet)} sizes="100vw" />
      {/* eslint-disable-next-line @next/next/no-img-element -- različit isečak po ekranu (<picture>), Unsplash sam menja veličinu */}
      <img
        src={`${photo.src}?rect=${CROPS.phone.rect}&auto=format&fit=crop&w=1080&q=${QUALITY}`}
        srcSet={phone}
        sizes="100vw"
        alt={alt}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-top xl:object-[100%_25%]"
      />
    </picture>
  );
}
