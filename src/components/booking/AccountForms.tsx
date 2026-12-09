"use client";

import { useActionState } from "react";
import { CircleCheck, LoaderCircle } from "@/components/site/icons";
import { changePatientPasswordAction, loginPatientAction, type LoginState, type PasswordState } from "@/lib/account-actions";

const T = {
  sr: { phone: "Broj telefona", password: "Lozinka", login: "Prijavi se", current: "Trenutna lozinka", next: "Nova lozinka (bar 8 znakova)", change: "Promeni lozinku", changed: "Lozinka je promenjena." },
  en: { phone: "Phone number", password: "Password", login: "Log in", current: "Current password", next: "New password (at least 8 characters)", change: "Change password", changed: "Your password has been changed." },
};

export function PatientLoginForm({ locale }: { locale: "sr" | "en" }) {
  const t = T[locale];
  const [state, action, pending] = useActionState<LoginState, FormData>(loginPatientAction, {});
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="locale" value={locale} />
      <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
        {t.phone}
        <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="06x xxx xxxx" defaultValue={state.phone ?? ""} className="input" required />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
        {t.password}
        <input name="password" type="password" autoComplete="current-password" className="input" required />
      </label>
      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-800">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary btn-lg w-full">
        {pending && <LoaderCircle className="h-5 w-5 animate-spin" />} {t.login}
      </button>
    </form>
  );
}

export function PatientPasswordForm({ locale }: { locale: "sr" | "en" }) {
  const t = T[locale];
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePatientPasswordAction, {});
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="locale" value={locale} />
      <input name="current" type="password" autoComplete="current-password" placeholder={t.current} className="input" required />
      <input name="next" type="password" autoComplete="new-password" placeholder={t.next} minLength={8} className="input" required />
      {state.error && <p className="text-sm font-semibold text-red-700">{state.error}</p>}
      {state.ok && (
        <p className="flex items-center gap-1.5 text-sm font-semibold text-green-700">
          <CircleCheck className="h-4 w-4" /> {t.changed}
        </p>
      )}
      <div>
        <button type="submit" disabled={pending} className="btn btn-outline btn-sm">
          {pending && <LoaderCircle className="h-4 w-4 animate-spin" />} {t.change}
        </button>
      </div>
    </form>
  );
}
