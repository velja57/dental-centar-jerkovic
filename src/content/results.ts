import type { CategoryKey } from "./category-slugs";
import type { SitePhoto } from "./images";

// Fotografije „pre i posle“ (galerija rezultata na početnoj strani).
// VAŽNO: objavljivati samo uz PISANU saglasnost pacijenta; lice se ne prikazuje, samo osmeh/zubi.
// Obe fotografije istog slučaja treba da budu istog kadra i iste veličine (najbolje 4:3, npr. 1600×1200),
// snimljene pod istim svetlom. Fajlove staviti u public/rezultati/ i ovde upisati putanju, npr. "/rezultati/krunice-pre.jpg".
// Dok je lista prazna, sekcija se na javnom sajtu ne prikazuje (u lokalnom pregledu se vidi primer izgleda).

export type ResultCase = {
  key: string;
  category: CategoryKey;
  title: { sr: string; en: string }; // npr. „Cirkonijum krunice na prednjim zubima“
  detail?: { sr: string; en: string }; // npr. „2 posete, 10 dana“
  before: SitePhoto;
  after: SitePhoto;
};

export const results: ResultCase[] = [];
