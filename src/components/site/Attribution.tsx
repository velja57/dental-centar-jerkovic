"use client";

import { useEffect } from "react";
import type { Attribution } from "@/lib/consent";

const KEY = "dcj_src";
const DAYS = 30;

/** Odakle je posetilac došao: utm oznake iz linka (Google profil, Instagram…) ili sajt sa kog je kliknuo. */
function detect(): Attribution | null {
  const url = new URL(window.location.href);
  const utm = (k: string) => url.searchParams.get(`utm_${k}`) ?? undefined;
  if (utm("source")) return { source: utm("source"), medium: utm("medium"), campaign: utm("campaign") };
  if (!document.referrer) return null;
  let host = "";
  try {
    host = new URL(document.referrer).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
  if (!host || host === window.location.hostname) return null;
  const known: [RegExp, string, string][] = [
    [/(^|\.)google\./, "google", "organic"],
    [/(^|\.)bing\.com$/, "bing", "organic"],
    [/(^|\.)instagram\.com$/, "instagram", "social"],
    [/(^|\.)facebook\.com$|(^|\.)fb\.com$/, "facebook", "social"],
    [/(^|\.)tiktok\.com$/, "tiktok", "social"],
  ];
  const hit = known.find(([re]) => re.test(host));
  return hit ? { source: hit[1], medium: hit[2], referrer: host } : { source: host, medium: "referral", referrer: host };
}

/**
 * Pamti izvor posete 30 dana samo u pregledaču posetioca (bez kolačića) i šalje ga uz online zakazivanje,
 * da ordinacija vidi koliko termina donose Google profil, Instagram ili pretraga. Bez ličnih podataka.
 * Direktna poseta ne briše raniji izvor (pacijent je često prvo došao sa Google-a, a zakazao sutradan).
 */
export function AttributionTracker() {
  useEffect(() => {
    try {
      const a = detect();
      if (a) window.localStorage.setItem(KEY, JSON.stringify({ ...a, at: Date.now() }));
    } catch {
      // privatni prozor: bez merenja izvora
    }
  }, []);
  return null;
}

export function readAttribution(): Attribution | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Attribution & { at?: number };
    if (!v.at || Date.now() - v.at > DAYS * 86_400_000) return null;
    return { source: v.source, medium: v.medium, campaign: v.campaign, referrer: v.referrer };
  } catch {
    return null;
  }
}
