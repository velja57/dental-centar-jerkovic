"use client";

import { useState } from "react";
import { CircleCheck, LoaderCircle, PhoneCall, PhoneIncoming, X } from "@/components/site/icons";
import { AmbulanceNote } from "@/components/site/AmbulanceNote";
import { requestCallback } from "@/lib/booking-actions";
import type { Dict } from "@/lib/dictionaries";
import { normalizePhone } from "@/lib/phone";

type Labels = Dict["booking"]["callback"];

/**
 * Dva puta do ordinacije pored online zakazivanja:
 * - „Hitno?“ — hitni slučajevi samo telefonom (tako radi ordinacija);
 * - „Pozovite me“ — ostavite broj, ordinacija zove u radno vreme (za one kojima je lakše razgovor).
 */
export function ContactOptions({
  locale,
  labels,
  emergency,
  phone,
  telHref,
}: {
  locale: "sr" | "en";
  labels: Labels;
  emergency: { title: string; text: string; call: string; danger: string };
  phone: string;
  telHref: string;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col rounded-3xl border border-red-100 bg-red-50/60 p-5">
        <p className="flex items-center gap-2 font-semibold text-red-900">
          <PhoneCall className="h-5 w-5" /> {emergency.title}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-red-900/80">{emergency.text}</p>
        <a href={telHref} data-track="phone_click" className="btn mt-4 self-start bg-red-600 text-white hover:bg-red-700">
          <PhoneCall className="h-4 w-4" /> {emergency.call} {phone}
        </a>
        <AmbulanceNote text={emergency.danger} className="mt-4 text-sm leading-relaxed text-red-900/80" />
      </div>
      <CallbackRequest locale={locale} labels={labels} />
    </div>
  );
}

export function CallbackRequest({ locale, labels }: { locale: "sr" | "en"; labels: Labels }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ fullName: "", phone: "", timeOfDay: "any" as "morning" | "afternoon" | "any", note: "", website: "" });
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "too_many">("idle");
  const tod = locale === "sr" ? { morning: "Pre podne", afternoon: "Popodne", any: "Svejedno" } : { morning: "Morning", afternoon: "Afternoon", any: "Any time" };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs = { fullName: form.fullName.trim().length < 2, phone: !normalizePhone(form.phone) };
    setErrors(errs);
    if (errs.fullName || errs.phone) {
      document.getElementById(errs.fullName ? "cb-name" : "cb-phone")?.focus();
      return;
    }
    setState("sending");
    const res = await requestCallback({ locale, ...form }).catch(() => ({ ok: false as const, error: "generic" as const }));
    setState(res.ok ? "sent" : res.error === "too_many" ? "too_many" : "error");
  }

  return (
    <div className="flex flex-col rounded-3xl border border-brand-100 bg-brand-50/60 p-5">
      <p className="flex items-center gap-2 font-semibold text-ink">
        <PhoneIncoming className="h-5 w-5 text-brand-600" /> {labels.title}
      </p>
      {state === "sent" ? (
        <p role="status" className="mt-3 flex items-center gap-2 text-sm font-semibold text-brand-800">
          <CircleCheck className="h-5 w-5" /> {labels.sent}
        </p>
      ) : !open ? (
        <>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{labels.text}</p>
          <button type="button" onClick={() => setOpen(true)} className="btn btn-outline mt-4 self-start bg-white">
            <PhoneIncoming className="h-4 w-4" /> {labels.open}
          </button>
        </>
      ) : (
        <form onSubmit={submit} noValidate className="mt-3 grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold text-slate-700">
              {labels.name}
              <input
                id="cb-name"
                className="input"
                autoComplete="name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                aria-invalid={errors.fullName}
              />
            </label>
            <label className="grid gap-1 text-sm font-semibold text-slate-700">
              {labels.phone}
              <input
                id="cb-phone"
                type="tel"
                inputMode="tel"
                className="input"
                autoComplete="tel"
                placeholder="06x xxx xxxx"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                aria-invalid={errors.phone}
              />
            </label>
          </div>
          <fieldset>
            <legend className="text-sm font-semibold text-slate-700">{labels.when}</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {(["morning", "afternoon", "any"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={form.timeOfDay === k}
                  onClick={() => setForm({ ...form, timeOfDay: k })}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-bold ${
                    form.timeOfDay === k ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  {tod[k]}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">
            {labels.note}
            <input className="input" value={form.note} maxLength={500} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </label>
          <div className="hidden" aria-hidden="true">
            <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </div>
          {(state === "error" || state === "too_many") && (
            <p role="alert" className="text-sm font-semibold text-red-700">
              {state === "too_many" ? labels.tooMany : locale === "sr" ? "Došlo je do greške. Pokušajte ponovo ili nas pozovite." : "Something went wrong. Please try again or call us."}
            </p>
          )}
          <div className="flex items-center gap-3">
            <button type="submit" disabled={state === "sending"} className="btn btn-brand">
              {state === "sending" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <PhoneIncoming className="h-4 w-4" />} {labels.submit}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500">
              <X className="h-4 w-4" /> {labels.close}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
