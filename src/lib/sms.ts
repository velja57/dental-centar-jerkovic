import "server-only";
import { db } from "@/db";
import { emailOutbox } from "@/db/schema";

/**
 * SMS preko Infobip-a (posluje i u Srbiji; isti nalog kasnije može i Viber poruke).
 * Podešavanje na Vercelu: INFOBIP_BASE_URL (npr. xxxxx.api.infobip.com), INFOBIP_API_KEY,
 * SMS_SENDER (ime pošiljaoca, npr. „DentalJerk“ — registruje se kod provajdera; bez njega šalje broj).
 * Bez ključa se poruka samo beleži u admin → Poruke (status „logged“), kao i mejlovi.
 */

/** Bez kvačica: SMS sa č/ć/š/ž/đ prelazi u drugo kodiranje i staje 70 umesto 160 znakova (duplo skuplje). */
export function toGsm(text: string) {
  return text
    .replace(/[čć]/g, "c")
    .replace(/[ČĆ]/g, "C")
    .replace(/š/g, "s")
    .replace(/Š/g, "S")
    .replace(/ž/g, "z")
    .replace(/Ž/g, "Z")
    .replace(/đ/g, "dj")
    .replace(/Đ/g, "Dj")
    .replace(/[„“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/·/g, "-");
}

export type OutgoingSms = { to: string; text: string; kind: string; appointmentId?: number | null };

export async function sendSms(msg: OutgoingSms): Promise<"sent" | "logged" | "failed"> {
  const base = process.env.INFOBIP_BASE_URL;
  const key = process.env.INFOBIP_API_KEY;
  const text = toGsm(msg.text);
  const to = msg.to.replace(/\D/g, "");
  let status: "sent" | "logged" | "failed" = "logged";
  let error: string | null = null;

  if (base && key && to) {
    try {
      const res = await fetch(`https://${base.replace(/^https?:\/\//, "").replace(/\/$/, "")}/sms/2/text/advanced`, {
        method: "POST",
        headers: { Authorization: `App ${key}`, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          messages: [{ destinations: [{ to }], ...(process.env.SMS_SENDER ? { from: process.env.SMS_SENDER } : {}), text }],
        }),
      });
      if (res.ok) status = "sent";
      else {
        status = "failed";
        error = `${res.status} ${await res.text()}`.slice(0, 500);
      }
    } catch (e) {
      status = "failed";
      error = String(e).slice(0, 500);
    }
  }

  try {
    await db.insert(emailOutbox).values({
      to: msg.to,
      subject: "SMS",
      html: "",
      text,
      kind: `sms_${msg.kind}`,
      appointmentId: msg.appointmentId ?? null,
      status,
      error,
    });
  } catch (e) {
    console.error("Upis SMS-a nije uspeo", e);
  }
  return status;
}
