import "server-only";
import { clinic } from "@/content/clinic";
import { reviews as staticReviews } from "@/content/reviews";
import type { Loc } from "@/lib/time";

export type ReviewItem = { author: string; authorUrl?: string; rating: number; text: string; when?: string; about?: string };
export type ReviewsData = { rating: number; count: number; items: ReviewItem[]; live: boolean };

const featuredStatic = staticReviews.find((r) => r.featured) ?? staticReviews[0];

/**
 * Recenzija za karticu na vrhu početne: uvek ista, ručno izabrana (content/reviews.ts). Ako je ista recenzija
 * stigla i uživo sa Google-a, koristi se Google-ov tekst i link ka autoru.
 */
export function featuredReview(data: ReviewsData, locale: Loc): ReviewItem {
  const live = data.live ? data.items.find((r) => r.author.trim().toLowerCase() === featuredStatic.author.toLowerCase()) : undefined;
  const base = live ?? { author: featuredStatic.author, rating: featuredStatic.rating, text: featuredStatic.text[locale] };
  return { ...base, about: featuredStatic.about?.[locale] };
}

type PlacesReview = {
  rating?: number;
  text?: { text?: string };
  originalText?: { text?: string; languageCode?: string };
  authorAttribution?: { displayName?: string; uri?: string };
  relativePublishTimeDescription?: string;
};

/**
 * Prave recenzije sa Google profila (Places API), osvežene jednom dnevno: uvek aktuelna ocena, broj
 * recenzija i najnovije recenzije, umesto ručno prepisanih. Prikazujemo ih onako kako ih Google vrati,
 * bez biranja, sa imenom autora i linkom ka njemu (uslov Google-a).
 * Potrebno: GOOGLE_PLACES_API_KEY na Vercelu (Google Cloud, Places API). Bez ključa: ručno unete recenzije.
 */
export async function getReviews(locale: Loc): Promise<ReviewsData> {
  const fallback: ReviewsData = {
    rating: clinic.google.rating,
    count: clinic.google.reviewCount,
    items: staticReviews.map((r) => ({ author: r.author, rating: r.rating, text: r.text[locale] })),
    live: false,
  };
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return fallback;
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${clinic.google.placeId}?languageCode=${locale}&regionCode=RS`, {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,reviews" },
      next: { revalidate: 86400 },
    });
    if (!res.ok) return fallback;
    const data = (await res.json()) as { rating?: number; userRatingCount?: number; reviews?: PlacesReview[] };
    const items = (data.reviews ?? [])
      .map((r) => ({
        author: r.authorAttribution?.displayName ?? "Google",
        authorUrl: r.authorAttribution?.uri,
        rating: r.rating ?? 5,
        // Na srpskoj verziji originalni tekst (bez mašinskog prevoda), na engleskoj Google-ov prevod
        text: (locale === "sr" ? (r.originalText?.text ?? r.text?.text) : (r.text?.text ?? r.originalText?.text)) ?? "",
        when: r.relativePublishTimeDescription,
      }))
      .filter((r) => r.text.trim().length > 0);
    if (!data.rating || !data.userRatingCount) return fallback;
    return { rating: data.rating, count: data.userRatingCount, items: items.length ? items : fallback.items, live: items.length > 0 };
  } catch {
    return fallback;
  }
}
