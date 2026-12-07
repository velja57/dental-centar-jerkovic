import type { Metadata } from "next";
import Link from "next/link";
import { sql } from "drizzle-orm";
import QRCode from "qrcode";
import { ExternalLink, ShieldAlert, Star } from "lucide-react";
import { CopyText, PrintButton } from "@/components/admin/CopyText";
import { PageHeader, Panel, StatTile } from "@/components/admin/ui";
import { LogoMark } from "@/components/site/Logo";
import { clinic } from "@/content/clinic";
import { db } from "@/db";
import { appointments } from "@/db/schema";
import { reviewAskList } from "@/lib/admin-data";
import { getReviews } from "@/lib/google-reviews";
import { requireSession } from "@/lib/auth";
import { holidaysBetween } from "@/lib/holidays";
import { absoluteUrl } from "@/lib/site";
import { addDays, fmtDateMedium, nowInClinic } from "@/lib/time";
import { reviewShortUrl } from "@/lib/review-request";

export const metadata: Metadata = { title: "Recenzije" };

const utm = (campaign: string) => `utm_source=google&utm_medium=organic&utm_campaign=${campaign}`;

export default async function ReviewsPage() {
  const s = await requireSession();
  const now = nowInClinic();
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const [[{ asked }], ask, qr, rv] = await Promise.all([
    db.select({ asked: sql<number>`count(*)` }).from(appointments).where(sql`${appointments.reviewRequestSentAt} >= ${since}`),
    reviewAskList(s),
    QRCode.toString(reviewShortUrl(), { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#10292a", light: "#ffffff" } }),
    getReviews("sr"),
  ]);
  const site = absoluteUrl("/");
  const holidays = holidaysBetween(now.date, addDays(now.date, 365));
  const signature = `Tim ${clinic.name}`;

  const replies = [
    {
      title: "Pozitivna recenzija",
      text: `Hvala vam na lepim rečima! Mnogo nam znači kada čujemo da ste zadovoljni. Radujemo se vašem sledećem dolasku.\n\n${signature}`,
    },
    {
      title: "Primedba ili neutralna recenzija",
      text: `Hvala što ste podelili svoje iskustvo. Žao nam je što nije sve bilo onako kako ste očekivali. Voleli bismo da čujemo više i da to ispravimo: pozovite nas na ${clinic.phoneDisplay}.\n\n${signature}`,
    },
    {
      title: "Negativna recenzija",
      text: `Žao nam je što ste nezadovoljni i ozbiljno shvatamo svaku primedbu. Zbog zaštite privatnosti pacijenata ne možemo javno da govorimo o detaljima, ali bismo voleli da razgovaramo sa vama lično. Molimo vas, pozovite nas na ${clinic.phoneDisplay}.\n\n${signature}`,
    },
    {
      title: "Recenzija koju ne prepoznajete",
      text: `Hvala na komentaru. Ne prepoznajemo opisanu situaciju. Ako ste bili kod nas, molimo vas da nas pozovete na ${clinic.phoneDisplay} kako bismo zajedno razgovarali i pomogli.\n\n${signature}`,
    },
  ];

  const posts = [
    `Zakažite kontrolu online, bez čekanja na telefonu: izaberete uslugu, doktora i slobodan termin, a potvrdu dobijate odmah. ${absoluteUrl(`/zakazivanje?${utm("gbp_post")}`)}`,
    `Prvi pregled deteta kod nas je upoznavanje: bez žurbe, uz igru i objašnjenja, da dete zavoli odlazak kod zubara. Dečji stomatolog: dr Ana Jovanović.`,
    `Hitne slučajeve (jak bol, otok, povreda zuba) primamo isključivo telefonom: ${clinic.phoneDisplay}. Isti broj važi i van radnog vremena, a dogovorićemo najraniji mogući termin.`,
    `Redovna kontrola na 6 meseci je najlakši način da sitni problemi ne postanu veliki. Slobodne termine vidite na sajtu: ${absoluteUrl(`/zakazivanje?usluga=kontrolni-pregled&${utm("gbp_post")}`)}`,
  ];

  const checklist: { title: string; body: string; copy?: string }[] = [
    {
      title: "Naziv: samo „Dental Centar Jerković“",
      body: "Sada je „Dental Centar Jerkovic - stomatološka ordinacija Batajnica“. Ključne reči u nazivu krše Google pravila i mogu dovesti do suspenzije profila.",
      copy: clinic.name,
    },
    {
      title: "Kategorije",
      body: "Glavna: Stomatolog. Dodatne, jer ih ordinacija zaista radi: Ortodont, Dečji stomatolog, Protetičar.",
    },
    { title: "Veb-sajt (sa oznakom izvora, da merimo posete sa Google-a)", body: `${site}?${utm("gbp")}`, copy: `${site}?${utm("gbp")}` },
    {
      title: "Link za zakazivanje",
      body: `${absoluteUrl(`/zakazivanje?${utm("gbp_booking")}`)}`,
      copy: absoluteUrl(`/zakazivanje?${utm("gbp_booking")}`),
    },
    { title: "Telefon", body: `${clinic.phoneDisplay}: isti broj kao na sajtu i Instagramu.`, copy: clinic.phoneDisplay },
    {
      title: "Posebno radno vreme za praznike",
      body: `Upisati kao „zatvoreno“ (sajt ih već zatvara za online zakazivanje): ${holidays
        .slice(0, 10)
        .map((h) => `${fmtDateMedium(h.date, "sr")} (${h.sr})`)
        .join(", ")}.`,
    },
    { title: "Fotografije", body: "Posle fotografisanja: fasada i ulaz (da pacijent prepozna zgradu), čekaonica, stolice, tim. Zatim 1–2 nove fotografije mesečno." },
    { title: "Objave", body: "Jedna kratka objava nedeljno (predlozi ispod). Redovne objave pokazuju Google-u i pacijentima da je profil aktivan." },
  ];

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          title="Recenzije i Google profil"
          subtitle="Recenzije najviše utiču na poziciju u Google mapama i na odluku novog pacijenta."
          actions={
            <a href={clinic.google.profileUrl} target="_blank" rel="noopener" className="btn btn-outline">
              <ExternalLink className="h-4 w-4" /> Google profil
            </a>
          }
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <StatTile
            label={rv.live ? "Ocena na Google-u (uživo)" : "Ocena na Google-u (provera 24.11.)"}
            value={`${String(Math.round(rv.rating * 10) / 10).replace(".", ",")} ★`}
            hint={`${rv.count} recenzija`}
          />
          <StatTile label="Molbe poslate (30 dana)" value={String(asked)} hint="iz admina, preko WhatsApp-a" />
          <StatTile label="Čeka molbu" value={String(ask.length)} hint="završen termin u poslednjih 14 dana" />
        </div>
        {ask.length > 0 && (
          <p className="mt-3 text-sm">
            <Link href="/admin" className="font-semibold text-brand-700">
              Pošaljite molbe sa početne strane („Zamolite za Google recenziju“) →
            </Link>
          </p>
        )}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[22rem_1fr]">
        <Panel className="print:border-0 print:shadow-none" bodyClass="p-5 print:p-0">
          <p className="mb-1 font-bold text-ink print:hidden">Kartica za recepciju</p>
          <p className="mb-4 text-sm text-slate-600 print:hidden">
            Odštampajte i stavite na pult ili vrata ordinacije. Pacijent skenira kod telefonom i odmah piše recenziju.
          </p>
          <div className="mx-auto flex w-[105mm] max-w-full flex-col items-center rounded-3xl border-2 border-brand-100 bg-white p-6 text-center print:rounded-none print:border-0">
            <LogoMark className="h-12 w-12" />
            <p className="mt-3 text-lg font-extrabold text-ink">{clinic.name}</p>
            <p className="mt-4 text-2xl font-extrabold text-ink">Hvala na poseti!</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">Vaše mišljenje nam mnogo znači. Skenirajte kod telefonom i ostavite recenziju na Google-u.</p>
            <div className="mt-4 w-44" dangerouslySetInnerHTML={{ __html: qr }} />
            <p className="mt-3 flex items-center gap-1 text-sm font-bold text-brand-700">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {reviewShortUrl().replace(/^https?:\/\//, "")}
            </p>
          </div>
          <div className="mt-4 text-center">
            <PrintButton label="Štampaj karticu" />
          </div>
        </Panel>

        <div className="grid content-start gap-6 print:hidden">
          <Panel title="Odgovori na recenzije">
            <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              Odgovorite na svaku recenziju u roku od 2–3 dana. U javnom odgovoru nikada ne potvrđujte da je osoba vaš pacijent i ne pominjite lečenje: to su
              zdravstveni podaci. Lažnu ili uvredljivu recenziju prijavite Google-u (tri tačke pored recenzije → Prijavi).
            </p>
            <div className="mt-4 grid gap-4">
              {replies.map((r) => (
                <div key={r.title} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold text-ink">{r.title}</p>
                    <CopyText text={r.text} />
                  </div>
                  <p className="mt-2 text-sm whitespace-pre-line text-slate-600">{r.text}</p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Google profil: šta podesiti (kada vlasnik da pristup)">
            <ol className="grid gap-4">
              {checklist.map((c, i) => (
                <li key={c.title} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-ink">{c.title}</span>
                    <span className="mt-0.5 block text-sm break-words text-slate-600">{c.body}</span>
                  </span>
                  {c.copy && <CopyText text={c.copy} />}
                </li>
              ))}
            </ol>
          </Panel>

          <Panel title="Predlozi objava za Google profil">
            <div className="grid gap-3">
              {posts.map((p) => (
                <div key={p} className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 p-4">
                  <p className="text-sm text-slate-700">{p}</p>
                  <CopyText text={p} />
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
