// Stranice pojedinačnih tretmana (npr. /usluge/implantologija/zubni-implant).
// MEDICINSKI SADRŽAJ: stranica postaje javna tek kada je stomatolog odobri u adminu (Sadržaj → Tretmani).
// Svaka izmena teksta poništava odobrenje (proverava se otisak sadržaja), pa izmenjen tekst ponovo čeka odobrenje.
// Tekstovi su namerno opšti i oprezni: bez obećanja, procenata uspeha i garancija; cene dolaze iz admina.
import type { CategoryKey } from "./category-slugs";
import { treatmentSlugs } from "./treatment-slugs";

type L = { sr: string; en: string };
type LL = { sr: string[]; en: string[] };

export type Treatment = {
  key: string;
  category: CategoryKey;
  slug: L;
  /** Usluge iz cenovnika (cene se čitaju iz baze) */
  services: string[];
  /** Usluga za dugme „Zakaži“ (najčešće pregled ili konsultacija) */
  bookService: string;
  title: L;
  h1: L;
  description: L;
  intro: L;
  who: LL;
  steps: { sr: { t: string; d: string }[]; en: { t: string; d: string }[] };
  duration: L;
  aftercare: LL;
  faq: { sr: { q: string; a: string }[]; en: { q: string; a: string }[] };
};

export const treatments: Treatment[] = [
  {
    key: "implant",
    category: "implanti",
    slug: { sr: "zubni-implant", en: "dental-implant" },
    services: ["implant-konsultacija", "ugradnja-implanta", "krunica-na-implantu"],
    bookService: "implant-konsultacija",
    title: { sr: "Zubni implant u Batajnici: postupak, trajanje i cena", en: "Dental implant in Batajnica, Belgrade: procedure, timing and price" },
    h1: { sr: "Zubni implant", en: "Dental implant" },
    description: {
      sr: "Kako izgleda ugradnja zubnog implanta, koliko traje, kome je namenjen i koliko košta u Dental Centru Jerković u Batajnici.",
      en: "What a dental implant involves, how long it takes, who it suits and what it costs at Dental Centar Jerković in Batajnica, Belgrade.",
    },
    intro: {
      sr: "Implant je titanijumski nosač koji se ugrađuje u vilicu na mesto izgubljenog zuba, a na njega se kasnije postavlja krunica. Tako se nadoknađuje zub bez brušenja susednih zuba. Da li je implant pravo rešenje za vas, procenjujemo na konsultaciji, posle pregleda i snimka.",
      en: "An implant is a titanium post placed in the jaw where a tooth is missing; a crown is later fitted on top. It replaces the tooth without grinding down the neighbouring teeth. Whether an implant is right for you is assessed at a consultation, after an examination and an X-ray.",
    },
    who: {
      sr: [
        "Nedostaje jedan zub ili više zuba, a susedni zubi su zdravi",
        "Proteza vam ne odgovara ili ne stoji stabilno",
        "Opšte zdravlje i količina kosti dozvoljavaju ugradnju (procenjuje se na pregledu)",
      ],
      en: [
        "One or more teeth are missing and the neighbouring teeth are healthy",
        "A denture doesn't suit you or isn't stable",
        "Your general health and bone volume allow an implant (assessed at the examination)",
      ],
    },
    steps: {
      sr: [
        { t: "Konsultacija i snimak", d: "Pregled, snimak i razgovor o mogućnostima. Dobijate plan terapije sa cenom po fazama." },
        { t: "Ugradnja implanta", d: "Implant se ugrađuje uz lokalnu anesteziju. Dobijate uputstvo za prve dane posle zahvata." },
        { t: "Period srastanja", d: "Implant srasta sa kosti, najčešće nekoliko meseci. U međuvremenu se dolazi na kontrole." },
        { t: "Krunica na implantu", d: "Kada je implant srastao, uzima se otisak i postavlja krunica." },
      ],
      en: [
        { t: "Consultation and X-ray", d: "Examination, X-ray and a talk about your options. You receive a treatment plan with prices per phase." },
        { t: "Implant placement", d: "The implant is placed under local anaesthesia. You get instructions for the first days afterwards." },
        { t: "Healing period", d: "The implant fuses with the bone, usually over several months, with check-ups in between." },
        { t: "Crown on the implant", d: "Once the implant has healed, an impression is taken and the crown is fitted." },
      ],
    },
    duration: {
      sr: "Sama ugradnja traje kraće od jednog sata po implantu. Ceo postupak, sa srastanjem i krunicom, najčešće traje nekoliko meseci; tačan plan dobijate posle pregleda.",
      en: "Placing one implant usually takes less than an hour. The whole process, including healing and the crown, usually takes several months; you receive an exact plan after the examination.",
    },
    aftercare: {
      sr: [
        "Prvih dana mekša hrana i izbegavanje žvakanja na tom mestu",
        "Uobičajeno pranje zuba, nežno oko implanta, i redovna higijena",
        "Kontrole po dogovoru i pregled bar jednom godišnje",
      ],
      en: [
        "Soft food for the first days and avoiding chewing on that side",
        "Normal brushing, gently around the implant, and good daily hygiene",
        "Check-ups as agreed and an examination at least once a year",
      ],
    },
    faq: {
      sr: [
        { q: "Da li ugradnja implanta boli?", a: "Zahvat se radi uz lokalnu anesteziju. Posle zahvata može postojati nelagodnost nekoliko dana; dobijate uputstvo šta da radite." },
        { q: "Da li svako može da dobije implant?", a: "Ne uvek. Zavisi od opšteg zdravlja i količine kosti, što procenjujemo na konsultaciji i snimku." },
        { q: "Koliko košta implant?", a: "Cene ugradnje i krunice su u tabeli ispod. Tačnu cenu za vaš slučaj dobijate u planu terapije posle pregleda." },
        { q: "Živim u inostranstvu. Može li procena unapred?", a: "Možete nam poslati snimak preko WhatsApp-a, pa dobijate okvirnu procenu pre dolaska. Konačan plan se potvrđuje posle pregleda." },
      ],
      en: [
        { q: "Does implant placement hurt?", a: "It is done under local anaesthesia. There may be some discomfort for a few days afterwards; you'll get instructions on what to do." },
        { q: "Can everyone get an implant?", a: "Not always. It depends on general health and bone volume, which we assess at the consultation and on the X-ray." },
        { q: "How much does an implant cost?", a: "Prices for placement and the crown are in the table below. You receive the exact price for your case in a treatment plan after the examination." },
        { q: "I live abroad. Can I get an estimate in advance?", a: "You can send us an X-ray via WhatsApp for a rough estimate before you travel. The final plan is confirmed after the examination." },
      ],
    },
  },
  {
    key: "krunica",
    category: "protetika",
    slug: { sr: "zubna-krunica", en: "dental-crown" },
    services: ["metalokeramicka-krunica", "cirkonijum-krunica", "emax-krunica"],
    bookService: "proteticka-konsultacija",
    title: { sr: "Zubne krunice u Batajnici: vrste, postupak i cene", en: "Dental crowns in Batajnica, Belgrade: types, procedure and prices" },
    h1: { sr: "Zubna krunica", en: "Dental crown" },
    description: {
      sr: "Metalokeramičke, cirkonijum i E-max krunice: kada su potrebne, kako se rade i koliko koštaju u Dental Centru Jerković u Batajnici.",
      en: "Metal-ceramic, zirconia and E-max crowns: when they're needed, how they're made and what they cost at Dental Centar Jerković.",
    },
    intro: {
      sr: "Krunica je „kapa“ koja prekriva oštećen ili lečen zub i vraća mu oblik, funkciju i izgled. Koju vrstu krunice preporučujemo zavisi od položaja zuba, zagrižaja i vaših želja, o čemu razgovaramo na protetičkoj konsultaciji.",
      en: "A crown is a cap that covers a damaged or treated tooth and restores its shape, function and appearance. Which type we recommend depends on the tooth's position, your bite and your wishes, which we discuss at a prosthodontic consultation.",
    },
    who: {
      sr: ["Zub je jako oštećen ili slomljen, pa plomba nije dovoljna", "Zub je lečen (kanal korena) i treba ga zaštititi", "Želite da promenite izgled zuba koji su promenili boju ili oblik"],
      en: ["A tooth is badly damaged or broken and a filling isn't enough", "A tooth has had root canal treatment and needs protection", "You want to change the look of discoloured or misshapen teeth"],
    },
    steps: {
      sr: [
        { t: "Pregled i plan", d: "Pregled, po potrebi snimak, izbor vrste krunice i plan sa cenom." },
        { t: "Priprema zuba", d: "Zub se brusi uz lokalnu anesteziju i uzima se otisak. Dobijate privremenu krunicu." },
        { t: "Izrada u laboratoriji", d: "Zubni tehničar izrađuje krunicu po otisku i odabranoj boji." },
        { t: "Probanje i cementiranje", d: "Proveravamo oblik, boju i zagrižaj, pa krunicu trajno cementiramo." },
      ],
      en: [
        { t: "Examination and plan", d: "Examination, an X-ray if needed, choosing the crown type and a priced plan." },
        { t: "Preparing the tooth", d: "The tooth is shaped under local anaesthesia and an impression is taken. You get a temporary crown." },
        { t: "Made in the lab", d: "A dental technician makes the crown from the impression in the chosen shade." },
        { t: "Fitting and cementing", d: "We check shape, shade and bite, then cement the crown permanently." },
      ],
    },
    duration: {
      sr: "Najčešće dve do tri posete u razmaku od nekoliko dana do dve nedelje, u zavisnosti od vrste krunice i broja zuba.",
      en: "Usually two to three visits a few days to two weeks apart, depending on the crown type and number of teeth.",
    },
    aftercare: {
      sr: ["Pranje zuba i konca kao i kod prirodnih zuba", "Izbegavanje grizenja vrlo tvrdih predmeta", "Redovne kontrole, da se na vreme vidi stanje zuba ispod krunice"],
      en: ["Brush and floss as with natural teeth", "Avoid biting very hard objects", "Regular check-ups so the tooth under the crown is monitored"],
    },
    faq: {
      sr: [
        { q: "Koja krunica je najbolja?", a: "Nema jedne najbolje: metalokeramička je proverena i povoljnija, cirkonijum i E-max su bez metala i estetski prirodniji. Preporuka zavisi od zuba i zagrižaja." },
        { q: "Da li brušenje zuba boli?", a: "Radi se uz lokalnu anesteziju. Posle toga zub može kratko biti osetljiv." },
        { q: "Koliko traje krunica?", a: "Uz dobru higijenu i redovne kontrole krunica može trajati mnogo godina, ali trajanje zavisi i od zuba ispod nje i navika." },
        { q: "Koliko koštaju krunice?", a: "Cene po vrsti krunice su u tabeli ispod. Tačan iznos dobijate u planu terapije." },
      ],
      en: [
        { q: "Which crown is best?", a: "There's no single best: metal-ceramic is proven and more affordable, zirconia and E-max are metal-free and look more natural. It depends on the tooth and your bite." },
        { q: "Does preparing the tooth hurt?", a: "It's done under local anaesthesia. The tooth may be briefly sensitive afterwards." },
        { q: "How long does a crown last?", a: "With good hygiene and regular check-ups a crown can last many years, but it also depends on the tooth underneath and your habits." },
        { q: "How much do crowns cost?", a: "Prices by crown type are in the table below. You receive the exact amount in a treatment plan." },
      ],
    },
  },
  {
    key: "proteza",
    category: "protetika",
    slug: { sr: "zubna-proteza", en: "dentures" },
    services: ["totalna-proteza", "skeletirana-proteza", "reparatura-proteze"],
    bookService: "proteticka-konsultacija",
    title: { sr: "Zubne proteze u Batajnici: totalna i skeletirana proteza", en: "Dentures in Batajnica, Belgrade: full and partial dentures" },
    h1: { sr: "Zubna proteza", en: "Dentures" },
    description: {
      sr: "Totalna i skeletirana proteza, popravka proteze: kako se rade, koliko traje navikavanje i cene u Dental Centru Jerković u Batajnici.",
      en: "Full and partial (cast) dentures and denture repairs: how they're made, getting used to them and prices at Dental Centar Jerković.",
    },
    intro: {
      sr: "Proteza nadoknađuje veći broj zuba ili sve zube u vilici. Totalna proteza se radi kada nema zuba, a skeletirana kada su neki zubi ostali i na njih se proteza oslanja. Na konsultaciji zajedno biramo rešenje koje vam odgovara.",
      en: "Dentures replace several or all teeth in a jaw. A full denture is made when there are no teeth left, and a partial (cast) denture when some teeth remain to support it. At the consultation we choose the solution that suits you.",
    },
    who: {
      sr: ["Nedostaje više zuba ili svi zubi u vilici", "Postojeća proteza je stara, ne stoji dobro ili je oštećena", "Implanti trenutno nisu opcija za vas"],
      en: ["Several or all teeth in a jaw are missing", "Your current denture is old, loose or damaged", "Implants aren't an option for you right now"],
    },
    steps: {
      sr: [
        { t: "Pregled i plan", d: "Pregled usne duplje, priprema preostalih zuba ako je potrebno i plan sa cenom." },
        { t: "Otisci", d: "Uzimaju se otisci vilica i određuje zagrižaj." },
        { t: "Proba", d: "Probamo raspored i boju zuba pre završne izrade." },
        { t: "Predaja i prilagođavanje", d: "Predajemo protezu, a na kontrolama je doterujemo dok ne bude udobna." },
      ],
      en: [
        { t: "Examination and plan", d: "Examination, preparing any remaining teeth if needed and a priced plan." },
        { t: "Impressions", d: "Impressions of the jaws are taken and the bite is recorded." },
        { t: "Try-in", d: "We try the arrangement and shade of the teeth before final production." },
        { t: "Fitting and adjustments", d: "We fit the denture and adjust it at check-ups until it's comfortable." },
      ],
    },
    duration: {
      sr: "Najčešće nekoliko poseta tokom dve do četiri nedelje. Navikavanje na novu protezu traje različito; prve nedelje su obično najteže i tada su kontrole najvažnije.",
      en: "Usually several visits over two to four weeks. Getting used to a new denture varies; the first weeks are usually the hardest, which is when check-ups matter most.",
    },
    aftercare: {
      sr: ["Svakodnevno čišćenje proteze i usne duplje", "Na početku mekša hrana i manji zalogaji", "Dođite na doterivanje ako proteza žulja, umesto da je ne nosite"],
      en: ["Clean the denture and your mouth every day", "Softer food and smaller bites at first", "Come in for an adjustment if it rubs, rather than leaving it out"],
    },
    faq: {
      sr: [
        { q: "Koja je razlika između totalne i skeletirane proteze?", a: "Totalna se radi kada nema zuba u vilici i oslanja se na desni. Skeletirana ima metalnu konstrukciju i oslanja se na preostale zube, pa je obično stabilnija i tanja." },
        { q: "Koliko se dugo navikava na protezu?", a: "Različito, najčešće nekoliko nedelja. Kontrole i doterivanje mnogo pomažu." },
        { q: "Da li popravljate staru protezu?", a: "Da, popravke i podlaganje proteze se rade, a na pregledu procenjujemo da li je bolje popraviti ili uraditi novu." },
        { q: "Koliko košta proteza?", a: "Cene su u tabeli ispod. Tačan iznos zavisi od vrste proteze i pripreme zuba." },
      ],
      en: [
        { q: "What's the difference between a full and a partial denture?", a: "A full denture is made when there are no teeth and rests on the gums. A partial (cast) denture has a metal frame and rests on the remaining teeth, so it's usually more stable and thinner." },
        { q: "How long does it take to get used to a denture?", a: "It varies, usually a few weeks. Check-ups and adjustments help a lot." },
        { q: "Do you repair old dentures?", a: "Yes, we do repairs and relines, and at the examination we assess whether repair or a new denture is better." },
        { q: "How much do dentures cost?", a: "Prices are in the table below. The exact amount depends on the type and any preparation needed." },
      ],
    },
  },
  {
    key: "fiksni-aparat",
    category: "ortodoncija",
    slug: { sr: "fiksni-aparatic", en: "fixed-braces" },
    services: ["fiksni-metalni-aparat", "fiksni-safirni-aparat", "kontrola-aparata", "retejner"],
    bookService: "ortodontska-konsultacija",
    title: { sr: "Fiksni aparatić u Batajnici: metalni i safirni, cene", en: "Fixed braces in Batajnica, Belgrade: metal and sapphire, prices" },
    h1: { sr: "Fiksni aparatić", en: "Fixed braces" },
    description: {
      sr: "Metalni i safirni fiksni aparat za decu i odrasle: kako izgleda terapija, koliko traje i cene kod ortodonta u Batajnici.",
      en: "Metal and sapphire fixed braces for children and adults: what treatment involves, how long it lasts and prices at our orthodontist in Batajnica.",
    },
    intro: {
      sr: "Fiksni aparat ispravlja položaj zuba i zagrižaj pomoću bravica zalepljenih na zube i luka koji ih postepeno pomera. Može se nositi i u odraslom dobu. Na ortodontskoj konsultaciji procenjujemo da li je terapija potrebna i koja vrsta aparata odgovara.",
      en: "Fixed braces straighten teeth and correct the bite with brackets bonded to the teeth and a wire that gradually moves them. They can be worn by adults too. At an orthodontic consultation we assess whether treatment is needed and which type suits you.",
    },
    who: {
      sr: ["Zubi su krivi, zbijeni ili imaju razmake", "Zagrižaj nije pravilan", "Deca u rastu i odrasli (procena na konsultaciji)"],
      en: ["Crooked, crowded or gapped teeth", "An incorrect bite", "Growing children and adults (assessed at the consultation)"],
    },
    steps: {
      sr: [
        { t: "Ortodontska konsultacija", d: "Pregled, snimci i otisci po potrebi, plan terapije i procena trajanja." },
        { t: "Postavljanje aparata", d: "Bravice se lepe na zube i postavlja se luk. Dobijate uputstvo za održavanje." },
        { t: "Redovne kontrole", d: "Aparat se podešava na kontrolama, najčešće na nekoliko nedelja." },
        { t: "Skidanje i retejner", d: "Posle skidanja aparata retejner čuva postignuti položaj zuba." },
      ],
      en: [
        { t: "Orthodontic consultation", d: "Examination, X-rays and impressions as needed, a treatment plan and expected duration." },
        { t: "Fitting the braces", d: "Brackets are bonded and the wire is placed. You get care instructions." },
        { t: "Regular check-ups", d: "The braces are adjusted at check-ups, usually every few weeks." },
        { t: "Removal and retainer", d: "After removal, a retainer keeps the teeth in their new position." },
      ],
    },
    duration: {
      sr: "Terapija najčešće traje od jedne do dve i po godine, u zavisnosti od složenosti. Procenu dobijate na konsultaciji.",
      en: "Treatment usually lasts one to two and a half years, depending on complexity. You get an estimate at the consultation.",
    },
    aftercare: {
      sr: ["Temeljno pranje zuba posle svakog obroka, uz interdentalne četkice", "Izbegavanje tvrde i lepljive hrane", "Redovno dolaženje na kontrole i nošenje retejnera posle terapije"],
      en: ["Thorough brushing after every meal, with interdental brushes", "Avoid hard and sticky food", "Attend check-ups regularly and wear the retainer after treatment"],
    },
    faq: {
      sr: [
        { q: "Koja je razlika između metalnog i safirnog aparata?", a: "Funkcionišu isto. Safirne bravice su providne i manje se vide, a metalne su povoljnije." },
        { q: "Da li je kasno za aparatić u odraslom dobu?", a: "Najčešće nije. Zubi mogu da se pomeraju i kod odraslih, ako su zubi i desni zdravi." },
        { q: "Da li aparat boli?", a: "Prvih dana posle postavljanja i podešavanja zubi mogu biti osetljivi; to obično brzo prolazi." },
        { q: "Koliko košta fiksni aparat?", a: "Cene aparata, kontrola i retejnera su u tabeli ispod. Ukupnu cenu terapije dobijate u planu." },
      ],
      en: [
        { q: "What's the difference between metal and sapphire braces?", a: "They work the same way. Sapphire brackets are clear and less visible; metal ones are more affordable." },
        { q: "Am I too old for braces?", a: "Usually not. Teeth can move in adults too, as long as the teeth and gums are healthy." },
        { q: "Do braces hurt?", a: "Teeth may be sore for a few days after fitting and adjustments; this usually passes quickly." },
        { q: "How much do fixed braces cost?", a: "Prices for braces, check-ups and retainers are in the table below. You receive the total in your treatment plan." },
      ],
    },
  },
  {
    key: "folije",
    category: "ortodoncija",
    slug: { sr: "providne-folije", en: "clear-aligners" },
    services: ["providne-folije", "retejner"],
    bookService: "ortodontska-konsultacija",
    title: { sr: "Providne folije (alajneri) u Batajnici: kako rade i cena", en: "Clear aligners in Batajnica, Belgrade: how they work and price" },
    h1: { sr: "Providne folije (alajneri)", en: "Clear aligners" },
    description: {
      sr: "Ispravljanje zuba providnim folijama: kome odgovaraju, kako izgleda terapija i cena kod ortodonta u Batajnici.",
      en: "Straightening teeth with clear aligners: who they suit, what treatment involves and the price at our orthodontist in Batajnica.",
    },
    intro: {
      sr: "Alajneri su providne folije koje se menjaju u serijama i postepeno pomeraju zube. Skoro se ne vide i skidaju se za jelo i pranje zuba. Nisu rešenje za svaki slučaj, pa na ortodontskoj konsultaciji procenjujemo da li su pravi izbor za vas.",
      en: "Aligners are clear trays worn in a series that gradually move the teeth. They're barely visible and come out for eating and brushing. They aren't right for every case, so at an orthodontic consultation we assess whether they suit you.",
    },
    who: {
      sr: ["Odrasli i stariji tinejdžeri sa blažim do umerenim nepravilnostima", "Želite diskretno ispravljanje zuba", "Spremni ste da folije nosite većinu dana"],
      en: ["Adults and older teenagers with mild to moderate issues", "You want discreet straightening", "You're ready to wear the aligners most of the day"],
    },
    steps: {
      sr: [
        { t: "Konsultacija", d: "Pregled, snimci i procena da li su folije pogodne za vaš slučaj." },
        { t: "Plan i izrada folija", d: "Na osnovu otisaka ili skena pravi se plan pomeranja i serija folija." },
        { t: "Nošenje i kontrole", d: "Folije se menjaju po planu, a na kontrolama pratimo napredak." },
        { t: "Retejner", d: "Na kraju retejner čuva novi položaj zuba." },
      ],
      en: [
        { t: "Consultation", d: "Examination, X-rays and an assessment of whether aligners suit your case." },
        { t: "Plan and aligners", d: "From impressions or a scan, a movement plan and a series of aligners are made." },
        { t: "Wearing and check-ups", d: "Aligners are changed as planned and we monitor progress at check-ups." },
        { t: "Retainer", d: "Finally, a retainer keeps the teeth in their new position." },
      ],
    },
    duration: {
      sr: "Trajanje zavisi od slučaja, najčešće od nekoliko meseci do oko dve godine. Folije treba nositi najveći deo dana.",
      en: "It depends on the case, usually from a few months to about two years. Aligners should be worn most of the day.",
    },
    aftercare: {
      sr: ["Folije se skidaju za jelo i piće osim vode", "Pranje zuba pre vraćanja folija", "Čišćenje folija po uputstvu"],
      en: ["Take aligners out to eat and drink anything but water", "Brush before putting them back in", "Clean the aligners as instructed"],
    },
    faq: {
      sr: [
        { q: "Da li se folije vide?", a: "Providne su i vrlo malo se primećuju." },
        { q: "Koliko sati dnevno treba nositi folije?", a: "Najveći deo dana i noću; tačno vreme dobijate u planu. Ako se ne nose dovoljno, terapija sporije napreduje." },
        { q: "Da li su folije bolje od fiksnog aparata?", a: "Zavisi od slučaja. Za neke nepravilnosti fiksni aparat je pouzdaniji, što procenjujemo na konsultaciji." },
        { q: "Koliko koštaju providne folije?", a: "Cena je u tabeli ispod; tačan iznos zavisi od broja folija u planu." },
      ],
      en: [
        { q: "Are aligners visible?", a: "They're clear and barely noticeable." },
        { q: "How many hours a day should I wear them?", a: "Most of the day and at night; your plan gives the exact time. Wearing them less slows progress." },
        { q: "Are aligners better than fixed braces?", a: "It depends on the case. For some problems fixed braces are more reliable, which we assess at the consultation." },
        { q: "How much do clear aligners cost?", a: "The price is in the table below; the exact amount depends on the number of aligners in your plan." },
      ],
    },
  },
  {
    key: "beljenje",
    category: "estetika",
    slug: { sr: "beljenje-zuba", en: "teeth-whitening" },
    services: ["beljenje-u-ordinaciji", "kucno-beljenje"],
    bookService: "prvi-pregled",
    title: { sr: "Beljenje zuba u Batajnici: u ordinaciji i kućno, cene", en: "Teeth whitening in Batajnica, Belgrade: in-clinic and at home, prices" },
    h1: { sr: "Beljenje zuba", en: "Teeth whitening" },
    description: {
      sr: "Beljenje zuba u ordinaciji i kućno beljenje folijama: kako izgleda, kome odgovara i cene u Dental Centru Jerković u Batajnici.",
      en: "In-clinic and at-home teeth whitening with trays: what it involves, who it suits and prices at Dental Centar Jerković.",
    },
    intro: {
      sr: "Beljenje svetli prirodnu boju zuba gelom pod kontrolom stomatologa. Pre beljenja proveravamo da li su zubi i desni zdravi, jer karijes i plombe utiču i na rezultat i na osetljivost. Plombe i krunice se beljenjem ne menjaju.",
      en: "Whitening lightens the natural colour of teeth with a gel under a dentist's supervision. Before whitening we check that teeth and gums are healthy, as decay and fillings affect both the result and sensitivity. Fillings and crowns don't change colour.",
    },
    who: {
      sr: ["Zdravi zubi koji su vremenom potamneli (kafa, čaj, pušenje)", "Želite svetliji osmeh pre posebne prilike", "Odrasli; trudnice i dojilje ne bi trebalo da bele zube"],
      en: ["Healthy teeth that have darkened over time (coffee, tea, smoking)", "You want a brighter smile before a special occasion", "Adults; whitening isn't recommended during pregnancy or breastfeeding"],
    },
    steps: {
      sr: [
        { t: "Pregled", d: "Proveravamo zube i desni i po potrebi prvo uklanjamo kamenac i lečimo karijes." },
        { t: "Izbor načina", d: "Beljenje u ordinaciji (jedna poseta) ili kućno beljenje folijama po meri." },
        { t: "Beljenje", d: "Gel se nanosi uz zaštitu desni; kod kućnog beljenja dobijate folije i uputstvo." },
        { t: "Kontrola", d: "Proveravamo rezultat i osetljivost zuba." },
      ],
      en: [
        { t: "Examination", d: "We check teeth and gums and, if needed, first remove tartar and treat decay." },
        { t: "Choosing the method", d: "In-clinic whitening (one visit) or at-home whitening with custom trays." },
        { t: "Whitening", d: "The gel is applied with the gums protected; for at-home whitening you get trays and instructions." },
        { t: "Check", d: "We check the result and any sensitivity." },
      ],
    },
    duration: {
      sr: "Beljenje u ordinaciji traje jednu posetu. Kućno beljenje traje najčešće jednu do dve nedelje nošenja folija po uputstvu.",
      en: "In-clinic whitening takes one visit. At-home whitening usually takes one to two weeks of wearing the trays as instructed.",
    },
    aftercare: {
      sr: ["Nekoliko dana izbegavati kafu, čaj, crno vino i pušenje", "Prolazna osetljivost je moguća; recite nam ako traje", "Rezultat se održava dobrom higijenom i redovnim čišćenjem kamenca"],
      en: ["Avoid coffee, tea, red wine and smoking for a few days", "Temporary sensitivity is possible; tell us if it persists", "Keep the result with good hygiene and regular cleaning"],
    },
    faq: {
      sr: [
        { q: "Da li beljenje oštećuje zube?", a: "Kada se radi pod kontrolom stomatologa i po uputstvu, beljenje se smatra bezbednim. Moguća je prolazna osetljivost." },
        { q: "Koliko traje efekat beljenja?", a: "Različito, u zavisnosti od navika (kafa, čaj, pušenje) i higijene." },
        { q: "Da li se bele i plombe?", a: "Ne. Plombe i krunice zadržavaju svoju boju, pa ih je ponekad potrebno zameniti posle beljenja." },
        { q: "Koliko košta beljenje zuba?", a: "Cene obe vrste beljenja su u tabeli ispod." },
      ],
      en: [
        { q: "Does whitening damage teeth?", a: "When done under a dentist's supervision and as instructed, whitening is considered safe. Temporary sensitivity is possible." },
        { q: "How long does whitening last?", a: "It varies with habits (coffee, tea, smoking) and hygiene." },
        { q: "Do fillings get whiter too?", a: "No. Fillings and crowns keep their colour, so they sometimes need replacing after whitening." },
        { q: "How much does whitening cost?", a: "Prices for both types are in the table below." },
      ],
    },
  },
  {
    key: "umnjak",
    category: "lecenje",
    slug: { sr: "vadjenje-umnjaka", en: "wisdom-tooth-removal" },
    services: ["hirursko-vadjenje", "vadjenje-zuba"],
    bookService: "prvi-pregled",
    title: { sr: "Vađenje umnjaka u Batajnici: postupak, oporavak i cena", en: "Wisdom tooth removal in Batajnica, Belgrade: procedure, recovery and price" },
    h1: { sr: "Vađenje umnjaka", en: "Wisdom tooth removal" },
    description: {
      sr: "Kada je potrebno vađenje umnjaka, kako izgleda zahvat, kakav je oporavak i cena u Dental Centru Jerković u Batajnici.",
      en: "When wisdom teeth need removing, what the procedure involves, recovery and price at Dental Centar Jerković.",
    },
    intro: {
      sr: "Umnjaci ne moraju uvek da se vade. Vađenje predlažemo kada prave probleme ili kada se na snimku vidi da će ih praviti. Odluka se donosi posle pregleda i snimka, a zahvat se radi uz lokalnu anesteziju.",
      en: "Wisdom teeth don't always need removing. We recommend it when they cause problems or when an X-ray shows they will. The decision is made after an examination and an X-ray, and the procedure is done under local anaesthesia.",
    },
    who: {
      sr: ["Umnjak boli, desni oko njega su otečene ili se upaljuju", "Umnjak nema mesta da izraste ili raste ukoso", "Umnjak je karijesan ili oštećuje susedni zub"],
      en: ["The wisdom tooth hurts or the gum around it swells or gets inflamed", "There's no room for it to come through or it grows at an angle", "It is decayed or damaging the neighbouring tooth"],
    },
    steps: {
      sr: [
        { t: "Pregled i snimak", d: "Procena položaja umnjaka i plan zahvata." },
        { t: "Anestezija", d: "Lokalna anestezija, da zahvat ne boli." },
        { t: "Vađenje", d: "Zub se vadi; kod hirurškog vađenja rana se po potrebi zašije." },
        { t: "Uputstvo i kontrola", d: "Dobijate uputstvo za oporavak i dolazite na kontrolu po dogovoru." },
      ],
      en: [
        { t: "Examination and X-ray", d: "Assessing the tooth's position and planning the procedure." },
        { t: "Anaesthesia", d: "Local anaesthesia so the procedure doesn't hurt." },
        { t: "Removal", d: "The tooth is removed; with surgical removal the area may be stitched." },
        { t: "Instructions and check-up", d: "You get recovery instructions and come back for a check-up as agreed." },
      ],
    },
    duration: {
      sr: "Zahvat najčešće traje od 20 minuta do sat vremena, u zavisnosti od položaja zuba. Oporavak obično traje nekoliko dana.",
      en: "The procedure usually takes 20 minutes to an hour, depending on the tooth's position. Recovery usually takes a few days.",
    },
    aftercare: {
      sr: ["Prvih sati ne ispirati usta i ne jesti dok anestezija traje", "Hladan oblog spolja i mekša, mlaka hrana prvih dana", "Bez pušenja nekoliko dana; javite se ako bol ili otok rastu"],
      en: ["Don't rinse or eat until the anaesthesia wears off", "A cold compress outside and soft, lukewarm food for the first days", "No smoking for a few days; contact us if pain or swelling gets worse"],
    },
    faq: {
      sr: [
        { q: "Da li vađenje umnjaka boli?", a: "Zahvat se radi uz lokalnu anesteziju. Posle zahvata nelagodnost i otok su uobičajeni nekoliko dana i ublažavaju se po uputstvu." },
        { q: "Da li svi umnjaci moraju da se izvade?", a: "Ne. Umnjak koji je pravilno izrastao i ne pravi probleme može da ostane." },
        { q: "Kada mogu na posao?", a: "Najčešće posle jednog do nekoliko dana, u zavisnosti od zahvata i posla." },
        { q: "Šta ako me umnjak jako boli sada?", a: "Hitne slučajeve primamo isključivo telefonom: pozovite nas i dogovorićemo najbrži mogući termin." },
      ],
      en: [
        { q: "Does wisdom tooth removal hurt?", a: "It's done under local anaesthesia. Discomfort and swelling are normal for a few days afterwards and eased by following the instructions." },
        { q: "Do all wisdom teeth need to come out?", a: "No. A wisdom tooth that has come through properly and causes no problems can stay." },
        { q: "When can I go back to work?", a: "Usually after one to a few days, depending on the procedure and your job." },
        { q: "What if it hurts badly right now?", a: "We only take urgent cases by phone: call us and we'll arrange the earliest possible appointment." },
      ],
    },
  },
  {
    key: "prvi-pregled-deteta",
    category: "decja",
    slug: { sr: "prvi-pregled-deteta", en: "childs-first-visit" },
    services: ["prvi-pregled-deteta", "zalivanje-fisura", "fluorizacija-dece"],
    bookService: "prvi-pregled-deteta",
    title: { sr: "Prvi pregled deteta kod zubara u Batajnici", en: "Your child's first dental visit in Batajnica, Belgrade" },
    h1: { sr: "Prvi pregled deteta kod stomatologa", en: "Your child's first dental visit" },
    description: {
      sr: "Kako izgleda prvi pregled deteta kod dečjeg stomatologa, kada doći i kako pripremiti dete, u Dental Centru Jerković u Batajnici.",
      en: "What a child's first visit to a pediatric dentist looks like, when to come and how to prepare your child, at Dental Centar Jerković.",
    },
    intro: {
      sr: "Prvi pregled je upoznavanje: dete se bez žurbe navikava na ordinaciju, stolicu i stomatologa, a vi dobijate savete o ishrani i pranju zuba. Cilj je da dete od prve posete zavoli odlazak kod zubara.",
      en: "The first visit is a chance to get to know us: your child gets used to the clinic, the chair and the dentist without any rush, and you get advice on diet and brushing. The aim is for your child to enjoy dental visits from the start.",
    },
    who: {
      sr: ["Deca do treće godine ili kada izraste prvih nekoliko zuba", "Starija deca koja do sada nisu bila kod stomatologa", "Deca koja se plaše zubara"],
      en: ["Children by about age three or once the first teeth come through", "Older children who haven't seen a dentist yet", "Children who are afraid of the dentist"],
    },
    steps: {
      sr: [
        { t: "Upoznavanje", d: "Dete razgleda ordinaciju i sedne u stolicu, uz roditelja." },
        { t: "Pregled", d: "Nežan pregled zuba i desni, bez bolnih postupaka." },
        { t: "Saveti roditeljima", d: "Pranje zuba, ishrana i navike koje čuvaju zube." },
        { t: "Plan i prevencija", d: "Po potrebi predlažemo zalivanje fisura ili fluorizaciju i dogovaramo kontrolu." },
      ],
      en: [
        { t: "Getting to know us", d: "Your child looks around and sits in the chair, with you nearby." },
        { t: "Examination", d: "A gentle check of teeth and gums, with no painful procedures." },
        { t: "Advice for parents", d: "Brushing, diet and habits that protect teeth." },
        { t: "Plan and prevention", d: "If needed we suggest fissure sealing or fluoride and arrange a check-up." },
      ],
    },
    duration: {
      sr: "Prvi pregled traje oko pola sata, bez žurbe. Kontrole se najčešće zakazuju na šest meseci.",
      en: "The first visit takes about half an hour, without rushing. Check-ups are usually every six months.",
    },
    aftercare: {
      sr: ["Pohvalite dete posle posete", "Ne koristite zubara kao pretnju („ako ne opereš zube…“)", "Redovno pranje zuba uz pomoć roditelja dok dete ne savlada tehniku"],
      en: ["Praise your child after the visit", "Don't use the dentist as a threat", "Help with brushing until your child has mastered it"],
    },
    faq: {
      sr: [
        { q: "Kada prvi put povesti dete kod zubara?", a: "Preporuka je do treće godine ili kada izraste prvih nekoliko zuba, i pre nego što se pojavi problem." },
        { q: "Kako da pripremim dete?", a: "Govorite o poseti pozitivno i jednostavno, bez reči „boli“ i „igla“. Ostalo prepustite nama." },
        { q: "Šta ako dete neće da sarađuje?", a: "Ništa ne radimo na silu. Ponekad je potrebno nekoliko kratkih poseta da se dete opusti." },
        { q: "Da li roditelj može da bude u ordinaciji?", a: "Da, roditelj je uz dete tokom pregleda." },
      ],
      en: [
        { q: "When should a child first see the dentist?", a: "By about age three or once the first teeth have come through, and before any problem appears." },
        { q: "How do I prepare my child?", a: "Talk about the visit positively and simply, without words like 'hurt' or 'needle'. Leave the rest to us." },
        { q: "What if my child won't cooperate?", a: "We never force anything. Sometimes a few short visits are needed for a child to relax." },
        { q: "Can a parent stay in the room?", a: "Yes, a parent stays with the child during the visit." },
      ],
    },
  },
];

export function treatmentBySlug(slug: string, locale: "sr" | "en") {
  return treatments.find((t) => t.slug[locale] === slug) ?? null;
}

export function treatmentByKey(key: string) {
  return treatments.find((t) => t.key === key) ?? null;
}

// Adrese moraju biti iste kao u treatment-slugs.ts (prekidač jezika koristi tu listu)
for (const t of treatments) {
  const s = treatmentSlugs.find((x) => x.key === t.key);
  if (!s || s.sr !== t.slug.sr || s.en !== t.slug.en || s.category !== t.category) {
    throw new Error(`treatment-slugs.ts nije usklađen za „${t.key}“`);
  }
}
