"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarHeart, CircleCheck, Eye, EyeOff, Gift, LoaderCircle, Smile, Users } from "@/components/site/icons";
import { createAccountFromBooking, linkAppointmentToAccount } from "@/lib/account-actions";

const T = {
  sr: {
    title: "Sačuvajte termin u svom nalogu i uđite u Klub Osmeh",
    titleNoLoyalty: "Sačuvajte termin u svom nalogu",
    perks: ["Svaka treća kontrola ili čišćenje kamenca 20% jeftinije", "Podsetnik kada je vreme za kontrolu", "Termini cele porodice (i dece) na jednom mestu"],
    perksNoLoyalty: ["Svi termini na jednom mestu", "Podsetnik kada je vreme za kontrolu", "Termini cele porodice (i dece) na jednom mestu"],
    password: "Izaberite lozinku (bar 8 znakova)",
    show: "Prikaži lozinku",
    marketing: "Želim obaveštenja o pogodnostima i akcijama ordinacije (nije obavezno)",
    submit: "Sačuvaj termin i uđi u Klub",
    submitNoLoyalty: "Sačuvaj termin u nalogu",
    hint: "Samo lozinka, 10 sekundi. Prijava je vašim brojem telefona.",
    done: "Dobrodošli! Termin je sačuvan u vašem nalogu.",
    open: "Otvori moj nalog",
    exists: "Za ovaj broj telefona već postoji nalog. Prijavite se, pa dodajte termin u nalog.",
    login: "Prijava",
    errPassword: "Lozinka mora imati bar 8 znakova.",
    errGeneric: "Nalog trenutno ne može da se napravi. Pokušajte ponovo.",
    linked: "Termin je sačuvan u vašem nalogu.",
    link: "Dodaj termin u moj nalog",
  },
  en: {
    title: "Save this appointment to your account and join the Smile Club",
    titleNoLoyalty: "Save this appointment to your account",
    perks: ["Every third check-up or scale & clean 20% off", "A reminder when your check-up is due", "Appointments for the whole family (and children) in one place"],
    perksNoLoyalty: ["All your appointments in one place", "A reminder when your check-up is due", "Appointments for the whole family (and children) in one place"],
    password: "Choose a password (at least 8 characters)",
    show: "Show password",
    marketing: "I'd like news about clinic offers and benefits (optional)",
    submit: "Save and join the Club",
    submitNoLoyalty: "Save to my account",
    hint: "Just a password, 10 seconds. You log in with your phone number.",
    done: "Welcome! The appointment is saved to your account.",
    open: "Open my account",
    exists: "An account already exists for this phone number. Log in, then add the appointment to it.",
    login: "Log in",
    errPassword: "The password must have at least 8 characters.",
    errGeneric: "The account can't be created right now. Please try again.",
    linked: "This appointment is saved to your account.",
    link: "Add this appointment to my account",
  },
};

/**
 * Poziv u Klub Osmeh odmah posle zakazivanja (pacijent je tada najmotivisaniji, a ime i telefon su već poznati).
 * Prijavljen član: termin je već u nalogu ili ga dodaje jednim dodirom.
 */
export function AccountCta({
  token,
  locale,
  loggedIn,
  linked,
  loyalty,
  accountHref,
  loginHref,
}: {
  token: string;
  locale: "sr" | "en";
  loggedIn: boolean;
  linked: boolean;
  loyalty: boolean;
  accountHref: string;
  loginHref: string;
}) {
  const t = T[locale];
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done" | "exists" | "error" | "password">(linked ? "done" : "idle");

  if (state === "done") {
    return (
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-brand-100 bg-brand-50/70 p-5 text-left">
        <p className="flex items-center gap-2 font-bold text-brand-900">
          <CircleCheck className="h-5 w-5 shrink-0" /> {loggedIn || linked ? t.linked : t.done}
        </p>
        <Link href={accountHref} className="btn btn-brand btn-sm">
          {t.open}
        </Link>
      </div>
    );
  }

  if (loggedIn) {
    return (
      <div className="mt-6 rounded-3xl border border-brand-100 bg-brand-50/70 p-5 text-left">
        <button
          type="button"
          disabled={state === "busy"}
          onClick={async () => {
            setState("busy");
            const res = await linkAppointmentToAccount(token).catch(() => ({ ok: false }));
            setState(res.ok ? "done" : "error");
          }}
          className="btn btn-brand"
        >
          {state === "busy" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CalendarHeart className="h-4 w-4" />} {t.link}
        </button>
        {state === "error" && <p className="mt-2 text-sm font-semibold text-red-700">{t.errGeneric}</p>}
      </div>
    );
  }

  const perks = loyalty ? t.perks : t.perksNoLoyalty;
  const icons = [loyalty ? Gift : CalendarHeart, Smile, Users];
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (password.length < 8) {
          setState("password");
          return;
        }
        setState("busy");
        const res = await createAccountFromBooking({ token, password, marketing }).catch(() => ({ ok: false as const, error: "generic" as const }));
        setState(res.ok ? "done" : res.error === "exists" ? "exists" : res.error === "password" ? "password" : "error");
      }}
      className="mt-6 overflow-hidden rounded-3xl border-2 border-coral-200 bg-white text-left shadow-soft"
    >
      <div className="bg-linear-to-r from-coral-50 to-brand-50 px-5 py-4">
        <p className="flex items-center gap-2 text-lg font-semibold text-ink">
          <Smile className="h-6 w-6 shrink-0 text-coral-600" /> {loyalty ? t.title : t.titleNoLoyalty}
        </p>
      </div>
      <div className="grid gap-4 p-5">
        <ul className="grid gap-2">
          {perks.map((p, i) => {
            const Icon = icons[i];
            return (
              <li key={p} className="flex items-center gap-2.5 text-[15px] text-slate-700">
                <Icon className="h-4 w-4 shrink-0 text-brand-600" /> {p}
              </li>
            );
          })}
        </ul>
        {state === "exists" ? (
          <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
            {t.exists}{" "}
            <Link href={loginHref} className="font-bold underline">
              {t.login}
            </Link>
          </p>
        ) : (
          <>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              {t.password}
              <span className="relative">
                <input
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (state === "password") setState("idle");
                  }}
                  className="input pr-11"
                  aria-invalid={state === "password"}
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  aria-label={t.show}
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm text-slate-600">
              <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-brand-600" />
              <span>{t.marketing}</span>
            </label>
            {(state === "password" || state === "error") && (
              <p role="alert" className="text-sm font-semibold text-red-700">
                {state === "password" ? t.errPassword : t.errGeneric}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={state === "busy"} className="btn btn-primary">
                {state === "busy" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Gift className="h-4 w-4" />} {loyalty ? t.submit : t.submitNoLoyalty}
              </button>
              <span className="text-xs text-slate-500">{t.hint}</span>
            </div>
          </>
        )}
      </div>
    </form>
  );
}
