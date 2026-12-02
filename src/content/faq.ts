import { emailEnabled } from "@/lib/features";
import { clinic } from "./clinic";

// Česta pitanja na početnoj: samo ono što posetilac pita pre zakazivanja. Adresa i radno vreme su odmah
// ispod, u delu „Kontakt i lokacija“, a pitanje o detetu koje se plaši zubara je na stranici dečje stomatologije.
export const generalFaq = {
  sr: [
    {
      q: "Da li je prvi pregled besplatan?",
      a: "Da. Na prvom pregledu pregledamo zube, razgovaramo o onome što vas muči i dobijate plan terapije sa cenom, bez ikakve obaveze.",
    },
    {
      q: "Kako da zakažem, pomerim ili otkažem termin?",
      a: `Termin zakazujete online u bilo koje doba ili telefonom na ${clinic.phoneDisplay}. Posle zakazivanja dobijate link „Pomeri ili otkaži termin“${emailEnabled ? " (i u e-mailu potvrde)" : ""}, preko koga sami menjate termin najkasnije ${clinic.booking.cancelHours} sata pre dolaska. Kasnije izmene dogovaramo telefonom.`,
    },
    {
      q: "Da li je moguće plaćanje na rate?",
      a: "Da, karticama na rate i čekovima, a za veće radove pravimo plan plaćanja u fazama. Sarađujemo i sa privatnim osiguravajućim kućama: javite nam pre dolaska koje osiguranje imate, pa ćemo proveriti šta pokriva.",
    },
    {
      q: "Da li primate hitne slučajeve?",
      a: `Da, ali isključivo telefonom: pozovite nas na ${clinic.phoneDisplay} i dogovorićemo najbrži mogući termin. Hitne intervencije se ne zakazuju online.`,
    },
  ],
  en: [
    {
      q: "Is the first check-up free?",
      a: "Yes. At your first visit we examine your teeth, talk about what's bothering you and give you a treatment plan with prices, with no obligation.",
    },
    {
      q: "How do I book, reschedule or cancel?",
      a: `Book online at any time or call us on ${clinic.phoneE164}. After booking you get a “Reschedule or cancel” link${emailEnabled ? " (also in your confirmation e-mail)" : ""} that lets you change the appointment yourself up to ${clinic.booking.cancelHours} hours before your visit. Later changes can be arranged by phone.`,
    },
    {
      q: "Can I pay in instalments?",
      a: "Yes, with instalment-enabled cards and cheques, and for larger treatments we set up a staged payment plan. We also work with private insurance companies: let us know which insurer you have before your visit and we'll check what's covered.",
    },
    {
      q: "Do you take emergencies?",
      a: `Yes, but by phone only: call us on ${clinic.phoneE164} and we'll arrange the earliest possible appointment. Emergency visits can't be booked online.`,
    },
  ],
};
