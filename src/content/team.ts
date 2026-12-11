// Tim ordinacije. Ime, boja u kalendaru i aktivnost menjaju se i u admin panelu (Podešavanja → Doktori);
// biografije i oblasti rada menjaju se ovde.

import { siteUrl } from "@/lib/site";
import type { SitePhoto } from "./images";

type L = { sr: string; en: string };

// PRIVREMENI portreti (public/tim/privremeno/, iz foldera „Photos of dentist“): to NISU naši doktori, na mantilima
// originala su izvezena imena drugih stomatologa. Samo pokazuju izgled sajta vlasniku dok ne stignu prave fotografije.
// Vide se lokalno, u probnim verzijama i dok sajt radi na adresi *.vercel.app (predlog za vlasnika). Čim se poveže
// pravi domen, sami nestaju i ostaju inicijali, da pacijent ne pomisli da je na slici njegov doktor.
// Isečeni su na isti kadar (glava i ramena, 4:5), tako da se tuđa imena i logotipi sa mantila ne vide.
// Kada stigne prava fotografija: staviti je u public/tim/ i upisati u `photo` umesto stand(...).
const proposalSite = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$|\.vercel\.app$/.test(siteUrl);
const stand = (file: string, alt: L): SitePhoto | undefined => (proposalSite ? { src: `/tim/privremeno/${file}`, alt } : undefined);

export type TeamMember = {
  slug: string;
  name: string; // bez titule; "dr" se dodaje automatski
  specialty: "pedijatrija" | "ortodoncija" | "protetika";
  role: L;
  bio: L;
  short: L; // jedna do dve rečenice za karticu na početnoj (prikazuje se cela)
  focus: { sr: string[]; en: string[] };
  // Portret (uspravan 4:5, npr. 1200×1500, svetla pozadina). Fajl u public/tim/, npr. { src: "/tim/milos-jerkovic.jpg", alt: {...} }.
  // Dok ga nema, prikazuje se kartica sa inicijalima u boji doktora.
  photo?: SitePhoto;
  color: string; // boja u kalendaru
  username: string; // korisničko ime za admin panel
  isAdmin?: boolean;
};

export const team: TeamMember[] = [
  {
    slug: "milos-jerkovic",
    name: "Miloš Jerković",
    specialty: "ortodoncija",
    role: { sr: "Ortodont", en: "Orthodontist" },
    bio: {
      sr: "Vodi ortodontske terapije za decu, tinejdžere i odrasle: mobilnim i fiksnim aparatima i providnim folijama. Na besplatnoj konsultaciji detaljno objašnjava plan, trajanje i cenu terapije.",
      en: "Leads orthodontic treatment for children, teenagers and adults with removable and fixed braces and clear aligners. At a free consultation explains the plan, duration and cost in detail.",
    },
    short: {
      sr: "Ispravlja zube deci, tinejdžerima i odraslima: mobilnim i fiksnim aparatima i providnim folijama.",
      en: "Straightens teeth for children, teenagers and adults with removable and fixed braces and clear aligners.",
    },
    focus: {
      sr: ["Mobilni aparati za decu", "Fiksni metalni i safirni aparati", "Providne folije", "Retejneri i praćenje rezultata"],
      en: ["Removable appliances for children", "Fixed metal and sapphire braces", "Clear aligners", "Retainers and follow-up"],
    },
    photo: stand("milos-jerkovic.webp", {
      sr: "Privremena fotografija: stomatolog sa naočarima u belom mantilu",
      en: "Placeholder photo: dentist with glasses in a white coat",
    }),
    color: "#e0662f",
    username: "jerkovic",
    isAdmin: true,
  },
  {
    slug: "ana-jovanovic",
    name: "Ana Jovanović",
    specialty: "pedijatrija",
    role: { sr: "Dečji stomatolog", en: "Pediatric dentist" },
    bio: {
      sr: "Sa decom radi strpljivo i nežno, kroz igru i objašnjavanje, tako da i najmlađi pacijenti iz ordinacije izlaze nasmejani. Veliku pažnju posvećuje prevenciji i savetima roditeljima.",
      en: "Works with children patiently and gently, through play and explanation, so even the youngest patients leave smiling. Puts great emphasis on prevention and advice for parents.",
    },
    short: {
      sr: "Sa decom radi strpljivo i nežno, kroz igru i objašnjavanje, i savetuje roditelje o prevenciji.",
      en: "Works with children patiently and gently, through play and explanation, and advises parents on prevention.",
    },
    focus: {
      sr: ["Prvi pregledi i upoznavanje", "Popravka mlečnih zuba", "Zalivanje fisura i fluorizacija", "Prevencija karijesa"],
      en: ["First visits and getting acquainted", "Baby tooth fillings", "Fissure sealants and fluoride", "Cavity prevention"],
    },
    photo: stand("ana-jovanovic-2.webp", {
      sr: "Privremena fotografija: nasmejana stomatološkinja u belom mantilu",
      en: "Placeholder photo: smiling dentist in a white coat",
    }),
    color: "#22988e",
    username: "ana",
  },
  {
    slug: "milos-milosevic",
    name: "Miloš Milošević",
    specialty: "protetika",
    role: { sr: "Stomatolog protetičar", en: "Prosthodontist" },
    bio: {
      sr: "Bavi se protetikom i estetikom: krunicama, mostovima, protezama i fasetama koje vraćaju funkciju i lep osmeh. Pre početka terapije objašnjava svaki korak i cenu.",
      en: "Focuses on prosthodontics and cosmetic work: crowns, bridges, dentures and veneers that restore function and a beautiful smile. Explains every step and the price before treatment starts.",
    },
    short: {
      sr: "Radi krunice, mostove, proteze i fasete. Pre početka terapije objašnjava svaki korak i cenu.",
      en: "Makes crowns, bridges, dentures and veneers. Explains every step and the price before treatment starts.",
    },
    focus: {
      sr: ["Cirkonijum i E-max krunice", "Mostovi i proteze", "Beljenje i fasete", "Lečenje zuba"],
      en: ["Zirconia and E-max crowns", "Bridges and dentures", "Whitening and veneers", "General treatment"],
    },
    photo: stand("milos-milosevic.webp", {
      sr: "Privremena fotografija: nasmejan stomatolog u tamnoj uniformi",
      en: "Placeholder photo: smiling dentist in dark scrubs",
    }),
    color: "#5b6ee1",
    username: "milosevic",
  },
];

export function teamContent(slug: string) {
  return team.find((m) => m.slug === slug);
}
