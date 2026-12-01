// Adrese stranica tretmana po jeziku (kratka lista, da je može koristiti i prekidač jezika u pregledaču).
import type { CategoryKey } from "./category-slugs";

export const treatmentSlugs: { key: string; category: CategoryKey; sr: string; en: string }[] = [
  { key: "implant", category: "implanti", sr: "zubni-implant", en: "dental-implant" },
  { key: "krunica", category: "protetika", sr: "zubna-krunica", en: "dental-crown" },
  { key: "proteza", category: "protetika", sr: "zubna-proteza", en: "dentures" },
  { key: "fiksni-aparat", category: "ortodoncija", sr: "fiksni-aparatic", en: "fixed-braces" },
  { key: "folije", category: "ortodoncija", sr: "providne-folije", en: "clear-aligners" },
  { key: "beljenje", category: "estetika", sr: "beljenje-zuba", en: "teeth-whitening" },
  { key: "umnjak", category: "lecenje", sr: "vadjenje-umnjaka", en: "wisdom-tooth-removal" },
  { key: "prvi-pregled-deteta", category: "decja", sr: "prvi-pregled-deteta", en: "childs-first-visit" },
];
