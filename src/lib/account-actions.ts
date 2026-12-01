"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { appointments, patientAccounts, patients } from "@/db/schema";
import { href } from "@/lib/i18n";
import { clearFailedLogins, clientIp, isLoginBlocked, recordFailedLogin } from "@/lib/login-guard";
import { hashPassword, verifyPassword } from "@/lib/password";
import { endPatientSession, getPatientSession, startPatientSession } from "@/lib/patient-auth";
import { normalizePhone } from "@/lib/phone";

type Loc = "sr" | "en";
const loc = (v: unknown): Loc => (v === "en" ? "en" : "sr");
const nowIso = () => new Date().toISOString();

async function patientByToken(token: string) {
  const [row] = await db
    .select({ p: patients })
    .from(appointments)
    .innerJoin(patients, eq(appointments.patientId, patients.id))
    .where(eq(appointments.token, String(token)));
  return row?.p ?? null;
}

/**
 * Nalog posle zakazivanja: broj telefona je već poznat, a link termina dokazuje da je osoba zakazala.
 * Za nalog se vezuje samo pacijent iz tog termina (ne svi sa istim brojem), da niko ne vidi tuđe termine.
 */
export async function createAccountFromBooking(input: {
  token: string;
  password: string;
  marketing: boolean;
}): Promise<{ ok: true } | { ok: false; error: "password" | "exists" | "generic" }> {
  try {
    if (typeof input.password !== "string" || input.password.length < 8 || input.password.length > 200) return { ok: false, error: "password" };
    const p = await patientByToken(input.token);
    if (!p || p.anonymizedAt) return { ok: false, error: "generic" };
    const session = await getPatientSession();
    const [existing] = await db.select().from(patientAccounts).where(eq(patientAccounts.phone, p.phone));
    if (existing) {
      // Nalog za ovaj broj već postoji: termin se dodaje samo ako je vlasnik naloga prijavljen
      if (session?.id !== existing.id) return { ok: false, error: "exists" };
      await db.update(patients).set({ accountId: existing.id }).where(eq(patients.id, p.id));
      return { ok: true };
    }
    const passwordHash = hashPassword(input.password);
    const [acc] = await db
      .insert(patientAccounts)
      .values({
        phone: p.phone,
        passwordHash,
        displayName: p.guardianName || p.fullName,
        marketingOptIn: !!input.marketing,
        marketingOptInAt: input.marketing ? nowIso() : null,
        lastLoginAt: nowIso(),
      })
      .returning({ id: patientAccounts.id });
    await db.update(patients).set({ accountId: acc.id }).where(eq(patients.id, p.id));
    await startPatientSession(acc.id, passwordHash);
    return { ok: true };
  } catch (e) {
    console.error("createAccountFromBooking", e);
    return { ok: false, error: "generic" };
  }
}

/** Prijavljen pacijent dodaje termin (svoj ili deteta sa istim brojem telefona) u nalog. */
export async function linkAppointmentToAccount(token: string): Promise<{ ok: boolean }> {
  const s = await getPatientSession();
  if (!s) return { ok: false };
  const p = await patientByToken(token);
  if (!p || p.phone !== s.phone || p.anonymizedAt) return { ok: false };
  await db.update(patients).set({ accountId: s.id }).where(eq(patients.id, p.id));
  return { ok: true };
}

export type LoginState = { error?: string; phone?: string };

export async function loginPatientAction(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const l = loc(fd.get("locale"));
  const rawPhone = String(fd.get("phone") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  const phone = normalizePhone(rawPhone);
  const msg = l === "sr" ? "Pogrešan broj telefona ili lozinka." : "Wrong phone number or password.";
  if (!phone) return { error: msg, phone: rawPhone };
  const key = `p:${phone}`;
  const ip = await clientIp();
  if (await isLoginBlocked(key, ip)) {
    return { error: l === "sr" ? "Previše pogrešnih pokušaja. Sačekajte 15 minuta." : "Too many failed attempts. Please wait 15 minutes.", phone: rawPhone };
  }
  const [acc] = await db.select().from(patientAccounts).where(eq(patientAccounts.phone, phone));
  if (!acc || !verifyPassword(password, acc.passwordHash)) {
    await recordFailedLogin(key, ip);
    await new Promise((r) => setTimeout(r, 500));
    return { error: msg, phone: rawPhone };
  }
  await clearFailedLogins(key, ip);
  await db.update(patientAccounts).set({ lastLoginAt: nowIso() }).where(eq(patientAccounts.id, acc.id));
  await startPatientSession(acc.id, acc.passwordHash);
  redirect(href(l, "account"));
}

export async function logoutPatientAction(fd: FormData) {
  await endPatientSession();
  redirect(href(loc(fd.get("locale")), "home"));
}

/** Obaveštenja o akcijama i pogodnostima: poseban, dobrovoljan pristanak (može se povući u svakom trenutku). */
export async function setMarketingAction(fd: FormData) {
  const s = await getPatientSession();
  if (!s) return;
  const on = fd.get("on") === "1";
  await db.update(patientAccounts).set({ marketingOptIn: on, marketingOptInAt: on ? nowIso() : null }).where(eq(patientAccounts.id, s.id));
  redirect(href(loc(fd.get("locale")), "account"));
}

export type PasswordState = { ok?: boolean; error?: string };

export async function changePatientPasswordAction(_prev: PasswordState, fd: FormData): Promise<PasswordState> {
  const l = loc(fd.get("locale"));
  const s = await getPatientSession();
  if (!s) return { error: l === "sr" ? "Prijavite se ponovo." : "Please log in again." };
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const [acc] = await db.select().from(patientAccounts).where(eq(patientAccounts.id, s.id));
  if (!acc || !verifyPassword(current, acc.passwordHash)) return { error: l === "sr" ? "Trenutna lozinka nije tačna." : "Current password is wrong." };
  if (next.length < 8) return { error: l === "sr" ? "Nova lozinka mora imati bar 8 znakova." : "The new password must have at least 8 characters." };
  const passwordHash = hashPassword(next);
  await db.update(patientAccounts).set({ passwordHash }).where(eq(patientAccounts.id, s.id));
  await startPatientSession(s.id, passwordHash);
  return { ok: true };
}
