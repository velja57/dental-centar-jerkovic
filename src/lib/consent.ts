/**
 * Verzija teksta politike privatnosti. Uz svako online zakazivanje čuvamo koju verziju je pacijent
 * prihvatio i kada (dokaz saglasnosti). Kada se politika privatnosti suštinski promeni, ovde upisati novi datum.
 */
export const CONSENT_VERSION = "2026-11-29";

/** Izvor posete (utm_* ili sajt sa kog je pacijent došao), bez ličnih podataka. */
export type Attribution = { source?: string; medium?: string; campaign?: string; referrer?: string };

export function cleanAttribution(a: unknown): Attribution | null {
  if (!a || typeof a !== "object") return null;
  const v = a as Record<string, unknown>;
  const pick = (k: string) => (typeof v[k] === "string" ? (v[k] as string).replace(/[^\w.\-+ ]/g, "").slice(0, 80) || undefined : undefined);
  const out: Attribution = { source: pick("source"), medium: pick("medium"), campaign: pick("campaign"), referrer: pick("referrer") };
  return out.source || out.referrer ? out : null;
}
