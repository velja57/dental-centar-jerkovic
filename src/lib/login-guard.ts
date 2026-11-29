import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema";

/**
 * Zaštita prijave u admin od pogađanja lozinke. Admin čuva zdravstvene podatke pacijenata, a korisnička
 * imena su poznata (README je javan), pa je bez ograničenja lozinka mogla da se pogađa bez kraja.
 * - 5 pogrešnih pokušaja za isto korisničko ime sa iste adrese → pauza 15 minuta
 *   (doktor koji se prijavljuje sa drugog mesta nije zaključan zbog tuđih pokušaja);
 * - 20 pogrešnih pokušaja sa iste adrese (bilo koje ime) → pauza 15 minuta.
 */
const WINDOW = "-15 minutes";
const MAX_PER_USER = 5;
const MAX_PER_IP = 20;

let ready: Promise<unknown> | null = null;

/** Tabela se pravi sama pri prvoj prijavi (idempotentno), da objava ne zahteva ručnu izmenu baze. */
function ensureTable() {
  ready ??= db
    .run(
      sql.raw(
        "CREATE TABLE IF NOT EXISTS login_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL, ip TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
      ),
    )
    .then(() => db.run(sql.raw("CREATE INDEX IF NOT EXISTS login_attempts_ip_idx ON login_attempts (ip, created_at)")))
    .catch((e) => {
      ready = null; // pokušaće ponovo sledeći put
      throw e;
    });
  return ready;
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "nepoznato").trim().slice(0, 64);
}

const recent = sql`${loginAttempts.createdAt} > datetime('now', ${WINDOW})`;

export async function isLoginBlocked(username: string, ip: string) {
  try {
    await ensureTable();
    const [[{ user }], [{ all }]] = await Promise.all([
      db
        .select({ user: sql<number>`count(*)` })
        .from(loginAttempts)
        .where(and(eq(loginAttempts.username, username), eq(loginAttempts.ip, ip), recent)),
      db
        .select({ all: sql<number>`count(*)` })
        .from(loginAttempts)
        .where(and(eq(loginAttempts.ip, ip), recent)),
    ]);
    return user >= MAX_PER_USER || all >= MAX_PER_IP;
  } catch (e) {
    // Greška u zaštiti ne sme da zaključa ordinaciju van admina
    console.error("login-guard", e);
    return false;
  }
}

export async function recordFailedLogin(username: string, ip: string) {
  try {
    await ensureTable();
    await db.insert(loginAttempts).values({ username, ip });
    await db.delete(loginAttempts).where(sql`${loginAttempts.createdAt} < datetime('now', '-1 day')`);
  } catch (e) {
    console.error("login-guard", e);
  }
}

export async function clearFailedLogins(username: string, ip: string) {
  try {
    await ensureTable();
    await db.delete(loginAttempts).where(and(eq(loginAttempts.username, username), eq(loginAttempts.ip, ip)));
  } catch (e) {
    console.error("login-guard", e);
  }
}
