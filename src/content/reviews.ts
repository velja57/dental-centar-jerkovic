// Prave Google recenzije ordinacije (sa Google Business profila).
// Srpski tekst je originalni tekst autora (proveren na Google profilu 2. 12. 2026.); vraćena su samo slova
// č, ć, š, ž i razmaci posle zareza koje autori nisu otkucali, reči su iste. Engleski tekst je prevod.
// „featured“: recenzija koja se prikazuje u kartici na vrhu početne strane.
export const reviews = [
  {
    author: "Mile Srna",
    rating: 5,
    featured: true,
    text: {
      sr: "Dr Miloš je zaista pre svega odličan stomatolog, vrlo pažljiv i odgovoran. Moje iskustvo je samo za pohvale, preporučujem.",
      en: "Dr Miloš is truly, above all, an excellent dentist, very attentive and responsible. My experience deserves nothing but praise. I recommend him.",
    },
  },
  {
    author: "Milica Vasić",
    rating: 5,
    featured: false,
    text: {
      sr: "Doktorka Ana je pokazala puno strpljenja u radu sa decom. Mojoj ćerki je popravila 2 zubića, bez anestezije, a i bez ijedne suze. Sve preporuke i za doktorku Anu i za doktora Miloša.",
      en: "Doctor Ana showed a lot of patience in working with children. She fixed two of my daughter's teeth, without anaesthesia and without a single tear. Full recommendations for both Doctor Ana and Doctor Miloš.",
    },
  },
  {
    author: "Uroš Nikšić",
    rating: 5,
    featured: false,
    text: {
      sr: "Preporuka, Ana je ultra pažljiva i posvećena. Veoma sam zadovoljan.",
      en: "Recommended. Ana is extremely attentive and dedicated. I am very satisfied.",
    },
  },
] as const;
