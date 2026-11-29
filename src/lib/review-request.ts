import { clinic } from "@/content/clinic";
import { waNumber } from "@/lib/phone";
import { absoluteUrl } from "@/lib/site";

/** Kratak link za recenziju na našem domenu (proxy ga preusmerava na Google formular za recenziju). */
export const reviewShortUrl = () => absoluteUrl("/recenzija");

/**
 * Tekst molbe za Google recenziju (WhatsApp). Isti za sve pacijente i neutralan: bez nagrada i bez
 * „ako ste zadovoljni“ (Google zabranjuje traženje samo pozitivnih recenzija). Za dete se obraćamo roditelju.
 */
export function reviewRequestText(p: { patientName: string; guardianName: string | null; locale?: string | null }) {
  const first = (n: string) => n.trim().split(/\s+/)[0] ?? n;
  if (p.locale === "en") {
    return `Hello ${first(p.guardianName ?? p.patientName)}, thank you for visiting ${clinic.name}! Your opinion means a lot to us: if you have a minute, please leave a short Google review. It also helps others find us: ${reviewShortUrl()}`;
  }
  const who = p.guardianName
    ? `Dobar dan, ${first(p.guardianName)}, hvala što ste doveli ${first(p.patientName)} kod nas!`
    : `Dobar dan, ${first(p.patientName)}, hvala što ste nam ukazali poverenje!`;
  return `${who} Vaše mišljenje nam mnogo znači: ako imate minut, ostavite kratku recenziju na Google-u. Tako pomažete i drugima da nas pronađu: ${reviewShortUrl()}\n\n${clinic.name}`;
}

export function reviewRequestWaHref(p: { patientName: string; patientPhone: string; guardianName: string | null; locale?: string | null }) {
  return `https://wa.me/${waNumber(p.patientPhone)}?text=${encodeURIComponent(reviewRequestText(p))}`;
}
