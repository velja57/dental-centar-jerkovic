/**
 * Da li sajt zaista šalje mejlove (potvrde, podsetnike, poziv na kontrolu): tek kada su na Vercelu
 * podešeni RESEND_API_KEY i EMAIL_FROM (potreban je sopstveni domen). Dok nisu, mejlovi se samo
 * beleže u admin → Poruke, a tekstovi na sajtu ne obećavaju mejl ni podsetnik.
 * Posle podešavanja ključeva i nove objave, tekstovi o mejlu i podsetnicima se sami vraćaju.
 *
 * Koristiti samo u serverskom kodu (na klijentu ove promenljive ne postoje). Bez "server-only"
 * oznake jer sadržaj usluga (koji ovo koristi) učitava i skripta za punjenje baze (seed).
 */
export const emailEnabled = Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

/**
 * SMS poruke (potvrda, podsetnik dan pre termina sa „Potvrđujem dolazak“, obaveštenje ordinaciji o novoj
 * rezervaciji): tek kada su na Vercelu podešeni INFOBIP_BASE_URL i INFOBIP_API_KEY (nalog kod Infobip-a,
 * plaća se po poruci). Dok nisu, poruke se samo beleže u admin → Poruke i sajt ne obećava SMS.
 */
export const smsEnabled = Boolean(process.env.INFOBIP_BASE_URL && process.env.INFOBIP_API_KEY);

/**
 * Klub Osmeh (popust na svaku treću kontrolu ili čišćenje kamenca): uključuje se tek kada vlasnik odobri
 * (i proveri pravila Stomatološke komore o popustima) — na Vercelu LOYALTY_ENABLED=1. Nalozi rade i bez toga.
 */
export const loyaltyEnabled = process.env.LOYALTY_ENABLED === "1";
