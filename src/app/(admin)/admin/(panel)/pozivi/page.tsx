import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Empty, PageHeader, Panel, rsd } from "@/components/admin/ui";
import { clinic } from "@/content/clinic";
import { logContactAction } from "@/lib/admin-actions";
import { requireSession } from "@/lib/auth";
import { callList, REASON_LABEL, type CallItem, type CallReason } from "@/lib/call-list";
import { href } from "@/lib/i18n";
import { displayPhone, telHref, waNumber } from "@/lib/phone";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Pozivi" };

const ORDER: CallReason[] = ["plan", "offer", "recall", "ortho", "debt"];

/** Gotova poruka za WhatsApp po razlogu poziva (osoblje je može izmeniti pre slanja). */
function message(it: CallItem) {
  const first = it.name.split(/\s+/)[0];
  const booking = absoluteUrl(href("sr", "booking"));
  switch (it.reason) {
    case "recall":
      return `Dobar dan, ${first}! Prošlo je više od 6 meseci od vaše poslednje kontrole u ordinaciji ${clinic.name}. Termin možete izabrati ovde: ${booking}?usluga=kontrolni-pregled ili nas pozovite na ${clinic.phoneDisplay}.`;
    case "plan":
      return `Dobar dan, ${first}! Javljamo se u vezi sa planom terapije koji ste prihvatili. Kada vam odgovara da zakažemo prvu fazu? ${clinic.name}, ${clinic.phoneDisplay}`;
    case "offer":
      return `Dobar dan, ${first}! Da li ste stigli da pogledate plan terapije koji smo vam poslali? Rado ćemo odgovoriti na sva pitanja. Plan: ${absoluteUrl(href("sr", "offer", it.planToken ?? ""))}`;
    case "ortho":
      return `Dobar dan, ${first}! Vreme je za kontrolu aparatića. Termin možete izabrati ovde: ${booking}?kategorija=ortodoncija ili nas pozovite na ${clinic.phoneDisplay}.`;
    case "debt":
      return `Dobar dan, ${first}! Ljubazno podsećamo da preostali iznos za lečenje u ordinaciji ${clinic.name} iznosi ${rsd(it.amount ?? 0)}. Za sva pitanja smo tu: ${clinic.phoneDisplay}.`;
  }
}

const OUTCOMES = [
  { value: "booked", label: "Zakazan termin", cls: "bg-green-50 text-green-800 ring-green-200 hover:bg-green-100" },
  { value: "no_answer", label: "Ne javlja se", cls: "bg-slate-50 text-slate-700 ring-slate-200 hover:bg-slate-100" },
  { value: "later", label: "Kasnije", cls: "bg-sky-50 text-sky-800 ring-sky-200 hover:bg-sky-100" },
  { value: "declined", label: "Ne želi", cls: "bg-red-50 text-red-700 ring-red-200 hover:bg-red-100" },
];

export default async function CallsPage() {
  await requireSession();
  const lists = await callList();
  const total = ORDER.reduce((s, r) => s + lists[r].length, 0);

  return (
    <>
      <PageHeader
        title="Lista za pozivanje"
        subtitle={total ? `${total} pacijenata treba kontaktirati` : "Trenutno nema koga da se zove"}
      />
      <p className="mb-6 max-w-3xl text-sm text-slate-500">
        Posle razgovora označite ishod: pacijent se sklanja sa liste (ne javlja se: 3 dana, kasnije: 14 dana, zakazan: 30 dana, ne želi: 6 meseci).
        Poruka na WhatsApp-u je već napisana, možete je izmeniti pre slanja.
      </p>
      <div className="grid gap-6">
        {ORDER.map((reason) => {
          const list = lists[reason];
          return (
            <Panel key={reason} title={`${REASON_LABEL[reason]} (${list.length})`} bodyClass="p-0">
              {list.length === 0 ? (
                <div className="p-5">
                  <Empty>Nema pacijenata u ovoj grupi.</Empty>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {list.map((it) => (
                    <li key={`${it.reason}-${it.patientId}-${it.planToken ?? ""}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                      <Link href={`/admin/pacijenti/${it.patientId}`} className="min-w-0">
                        <span className="block font-bold text-ink">{it.name}</span>
                        <span className="block text-sm text-slate-500">
                          {displayPhone(it.phone)} · {it.detail}
                          {it.amount ? ` · ${rsd(it.amount)}` : ""}
                        </span>
                      </Link>
                      <span className="flex flex-wrap items-center gap-2">
                        <a href={telHref(it.phone)} className="btn btn-sm btn-outline" aria-label={`Pozovi ${it.name}`}>
                          <Phone className="h-4 w-4" />
                        </a>
                        <a
                          href={`https://wa.me/${waNumber(it.phone)}?text=${encodeURIComponent(message(it))}`}
                          target="_blank"
                          rel="noopener"
                          className="btn btn-sm bg-[#25D366]/12 text-[#128C4B]"
                          aria-label="WhatsApp poruka"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                        {OUTCOMES.map((o) => (
                          <form key={o.value} action={logContactAction}>
                            <input type="hidden" name="patientId" value={it.patientId} />
                            <input type="hidden" name="reason" value={it.reason} />
                            <input type="hidden" name="outcome" value={o.value} />
                            <SubmitButton className={`btn btn-sm ring-1 ${o.cls}`}>{o.label}</SubmitButton>
                          </form>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          );
        })}
      </div>
    </>
  );
}
