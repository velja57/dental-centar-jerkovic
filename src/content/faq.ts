import { emailEnabled } from "@/lib/features";
import { clinic } from "./clinic";

// Česta pitanja na početnoj: samo ono što posetilac pita pre zakazivanja. Adresa i radno vreme su odmah
// ispod, u delu „Kontakt i lokacija“, a pitanje o detetu koje se plaši zubara je na stranici dečje stomatologije.
export const generalFaq = {
  sr: [
    // Isti tekst kao na stranici „Lečenje zuba“ (services.ts); izmenu potvrđuje stomatolog
    {
      q: "Da li popravka zuba boli?",
      a: "Pre intervencije dobijate savremenu lokalnu anesteziju, pa većina pacijenata oseti samo blag pritisak. Ako se plašite, recite nam, idemo vašim tempom.",
    },
    {
      q: "Šta me čeka na prvom pregledu?",
      a: "Pregledamo zube, razgovaramo o onome što vas muči i dobijate plan terapije sa cenom. Prvi pregled je besplatan i ni na šta vas ne obavezuje.",
    },
    {
      q: "Kako da zakažem, pomerim ili otkažem termin?",
      a: `Termin zakazujete online u bilo koje doba ili telefonom na ${clinic.phoneDisplay}. Posle zakazivanja dobijate link „Pomeri ili otkaži termin“${emailEnabled ? " (i u e-mailu potvrde)" : ""}, preko koga sami menjate termin najkasnije ${clinic.booking.cancelHours} sata pre dolaska. Kasnije izmene dogovaramo telefonom.`,
    },
    {
      q: "Mogu li da platim na rate ili preko osiguranja?",
      a: "Na rate možete karticama i čekovima, a za veće radove pravimo plan plaćanja u fazama. Sarađujemo i sa privatnim osiguravajućim kućama: javite nam pre dolaska koje osiguranje imate, pa ćemo proveriti šta pokriva. Mi smo privatna ordinacija i ne radimo preko RFZO-a (zdravstvene knjižice).",
    },
    {
      q: "Da li primate hitne slučajeve?",
      a: `Da, ali isključivo telefonom: pozovite nas na ${clinic.phoneDisplay} i dogovorićemo najraniji mogući termin. Isti broj važi i van radnog vremena. Ako teško dišete ili gutate, otok se brzo širi ili krvarenje ne staje, odmah zovite Hitnu pomoć na 194.`,
    },
  ],
  en: [
    {
      q: "Does having a tooth fixed hurt?",
      a: "You get modern local anaesthesia before the procedure, so most patients feel only slight pressure. If you're anxious, tell us, and we'll go at your pace.",
    },
    {
      q: "What happens at the first check-up?",
      a: "We examine your teeth, talk about what's bothering you and give you a treatment plan with prices. The first check-up is free and there's no obligation.",
    },
    {
      q: "How do I book, reschedule or cancel?",
      a: `Book online at any time or call us on ${clinic.phoneE164}. After booking you get a “Reschedule or cancel” link${emailEnabled ? " (also in your confirmation e-mail)" : ""} that lets you change the appointment yourself up to ${clinic.booking.cancelHours} hours before your visit. Later changes can be arranged by phone.`,
    },
    {
      q: "Can I pay in instalments or through insurance?",
      a: "You can pay in instalments with instalment-enabled cards and cheques, and for larger treatments we set up a staged payment plan. We also work with private insurance companies: let us know which insurer you have before your visit and we'll check what's covered. We're a private clinic and don't work with Serbian public health insurance (RFZO).",
    },
    {
      q: "Do you take emergencies?",
      a: `Yes, but by phone only: call us on ${clinic.phoneE164} and we'll arrange the earliest possible appointment. The same number applies outside opening hours. If you have trouble breathing or swallowing, the swelling is spreading fast or the bleeding won't stop, call an ambulance straight away on 194.`,
    },
  ],
};
