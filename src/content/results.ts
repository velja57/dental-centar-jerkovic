import type { SitePhoto } from "./images";

// Fotografije „pre i posle“ za deo „Izbeljivanje zuba“ na početnoj.
// VAŽNO: objavljivati samo uz PISANU saglasnost pacijenta; lice se ne prikazuje, samo osmeh.
// Obe fotografije moraju biti istog kadra, iste veličine i pod istim svetlom (kvadrat, npr. 1600×1600, usta oko sredine),
// bez filtera i ulepšavanja. Fajlove staviti u public/rezultati/ i ovde upisati putanje, npr. "/rezultati/izbeljivanje-pre.webp".
// Dok je whiteningCase null, prikazuje se ilustracija ispod, uvek sa oznakom da nije fotografija pacijenta.

export type WhiteningCase = {
  before: SitePhoto;
  after: SitePhoto;
  /** Kratko o slučaju, npr. „Izbeljivanje u ordinaciji, jedna poseta“ */
  note?: { sr: string; en: string };
};

export const whiteningCase: WhiteningCase | null = null;

// Ista Unsplash fotografija: „posle“ je bez izmena, a „pre“ je ilustracija (scripts/izbeljivanje-ilustracija.mjs)
export const whiteningIllustration: WhiteningCase = {
  before: {
    src: "/izbeljivanje/ilustracija-pre.webp",
    alt: {
      sr: "Ilustracija: osmeh sa toplijom, žućkastom nijansom zuba pre izbeljivanja, nije fotografija pacijenta",
      en: "Illustration: a smile with warmer, yellowish teeth before whitening, not a patient photo",
    },
  },
  after: {
    src: "/izbeljivanje/ilustracija-posle.webp",
    alt: {
      sr: "Ilustracija: isti osmeh sa svetlijim zubima posle izbeljivanja, nije fotografija pacijenta",
      en: "Illustration: the same smile with lighter teeth after whitening, not a patient photo",
    },
  },
};
