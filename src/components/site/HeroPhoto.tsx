import type { SitePhoto } from "@/content/images";

/*
 * Porodična fotografija u vrhu početne strane (Unsplash, original 3840×2160).
 * Na svakom ekranu ide poseban isečak, da lica (tata, dečak, mama) nikad ne budu ispod naslova,
 * da glave roditelja stoje odmah ispod menija i da pregledač učita tačno onoliko piksela koliko se vidi:
 *  - telefon: uzak kadar oko sva tri lica, iznad teksta;
 *  - tablet i manji laptop: cela širina fotografije bez praznog zida iznad glava, iznad teksta;
 *  - računar (od 1280 px): fotografija desno od teksta, lica prislonjena uz desnu ivicu.
 * Svaki isečak odseca vrh originala (zid iznad glava), pa su glave bliže meniju.
 * Mere u originalu: vrh kose mame y≈240, tate y≈304, dečaka y≈420; najniža brada y≈1065; lica x≈1086–2541.
 * Naslov na telefonu i tabletu počinje ispod brade, a preliv ispod nje (page.tsx) računa se iz istih
 * brojeva i odnosa strana; uz novu fotografiju treba ponovo odrediti isečke, padding i preliv.
 */
const CROPS = {
  // 5:4, od y=80: kosa mame ~32 px ispod vrha kadra na telefonu od 390 px
  phone: { rect: "838,80,1950,1560", widths: [640, 828, 1080, 1290, 1600, 1950] },
  // 3840:2060 (ceo kadar u širinu, bez gornjih 100 px zida); okvir u page.tsx ima isti odnos strana
  tablet: { rect: "0,100,3840,2060", widths: [828, 1080, 1366, 1640, 2048, 2560, 3072] },
  // Od y=50, poravnat gore desno: na 1536×730 kosa mame je ~70 px od vrha, odmah ispod dugmadi menija
  desktop: { rect: "0,50,2700,2110", widths: [1080, 1366, 1600, 2048, 2400, 2700] },
};
const QUALITY = 80;

function srcSet(src: string, { rect, widths }: { rect: string; widths: number[] }) {
  return widths.map((w) => `${src}?rect=${rect}&auto=format&fit=crop&w=${w}&q=${QUALITY} ${w}w`).join(", ");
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
        className="absolute inset-0 h-full w-full object-cover object-top xl:object-right-top"
      />
    </picture>
  );
}
