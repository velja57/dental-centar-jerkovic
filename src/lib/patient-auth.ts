import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "@/db";
import { patientAccounts } from "@/db/schema";

// Prijava pacijenata (Klub Osmeh) — odvojena od prijave osoblja: drugi kolačić, drugi „otisak“.
const COOKIE = "dcj_pt";
const MAX_AGE = 60 * 60 * 24 * 90; // 90 dana

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET nije podešen");
  return s;
}

const sign = (payload: string) => createHmac("sha256", secret()).update(`pt:${payload}`).digest("base64url");
// Promena lozinke poništava sve ranije prijave (kao kod osoblja)
const stamp = (hash: string) => createHmac("sha256", secret()).update(`ptpw:${hash}`).digest("base64url").slice(0, 16);

export async function startPatientSession(accountId: number, passwordHash: string) {
  const payload = Buffer.from(JSON.stringify({ a: accountId, e: Math.floor(Date.now() / 1000) + MAX_AGE, v: stamp(passwordHash) })).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endPatientSession() {
  (await cookies()).delete(COOKIE);
}

export type PatientSession = { id: number; phone: string; name: string; marketingOptIn: boolean; createdAt: string };

export const getPatientSession = cache(async (): Promise<PatientSession | null> => {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const a = Buffer.from(sign(payload));
  const b = Buffer.from(sig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { a: number; e: number; v: string };
    if (!data.a || !data.v || data.e < Date.now() / 1000) return null;
    const [acc] = await db.select().from(patientAccounts).where(eq(patientAccounts.id, data.a));
    if (!acc) return null;
    const x = Buffer.from(data.v);
    const y = Buffer.from(stamp(acc.passwordHash));
    if (x.length !== y.length || !timingSafeEqual(x, y)) return null;
    return { id: acc.id, phone: acc.phone, name: acc.displayName, marketingOptIn: acc.marketingOptIn, createdAt: acc.createdAt };
  } catch {
    return null;
  }
});
