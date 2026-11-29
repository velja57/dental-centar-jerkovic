// Izmene baze (nove tabele i kolone), redom i samo jednom. Pokreće se pri svakoj objavi na Vercelu
// (npm run build) i lokalno: npm run db:migrate. Već urađene izmene se preskaču (tabela schema_migrations),
// pa je skriptu bezbedno pokrenuti više puta. Postojeći podaci se nikad ne brišu.
// Uz svaku izmenu ovde, ista kolona/tabela se dodaje i u src/db/schema.ts.
import { createClient } from "@libsql/client";

const url = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || "file:./data/dental.db";
const authToken = process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN || undefined;

/** @type {{ id: string; steps: ({ addColumn: [string, string, string] } | { sql: string })[] }[]} */
const migrations = [
  {
    id: "001-login-attempts",
    steps: [
      {
        sql: "CREATE TABLE IF NOT EXISTS login_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL, ip TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
      },
      { sql: "CREATE INDEX IF NOT EXISTS login_attempts_ip_idx ON login_attempts (ip, created_at)" },
    ],
  },
  {
    // Pacijent potvrđuje dolazak preko linka iz podsetnika
    id: "002-patient-confirmed",
    steps: [{ addColumn: ["appointments", "patient_confirmed_at", "TEXT"] }],
  },
  {
    // „Pozovite me“: zahtevi za povratni poziv sa sajta
    id: "003-callback-requests",
    steps: [
      {
        sql: "CREATE TABLE IF NOT EXISTS callback_requests (id INTEGER PRIMARY KEY AUTOINCREMENT, full_name TEXT NOT NULL, phone TEXT NOT NULL, note TEXT, time_of_day TEXT NOT NULL DEFAULT 'any', locale TEXT NOT NULL DEFAULT 'sr', status TEXT NOT NULL DEFAULT 'new', handled_by INTEGER, handled_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
      },
      { sql: "CREATE INDEX IF NOT EXISTS callback_requests_status_idx ON callback_requests (status, created_at)" },
    ],
  },
];

async function main() {
  if (url.startsWith("file:")) {
    const { mkdirSync } = await import("node:fs");
    const { dirname } = await import("node:path");
    mkdirSync(dirname(url.slice("file:".length)), { recursive: true });
  }
  const db = createClient({ url, authToken });
  await db.execute("CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (datetime('now')))");
  const done = new Set((await db.execute("SELECT id FROM schema_migrations")).rows.map((r) => String(r.id)));

  // Prazna baza (prvo pokretanje pre db:push): tabele pravi drizzle, ovde nemamo šta da menjamo
  const hasAppointments = (await db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='appointments'")).rows.length > 0;
  if (!hasAppointments) {
    console.log("migrate: baza još nema tabele (pokrenuti npm run setup), preskačem.");
    return;
  }

  let applied = 0;
  for (const m of migrations) {
    if (done.has(m.id)) continue;
    for (const step of m.steps) {
      if ("addColumn" in step) {
        const [table, column, type] = step.addColumn;
        const cols = (await db.execute(`PRAGMA table_info(${table})`)).rows.map((r) => String(r.name));
        if (!cols.includes(column)) await db.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
      } else {
        await db.execute(step.sql);
      }
    }
    await db.execute({ sql: "INSERT INTO schema_migrations (id) VALUES (?)", args: [m.id] });
    console.log(`migrate: ${m.id}`);
    applied++;
  }
  console.log(applied ? `migrate: urađenih izmena: ${applied}.` : "migrate: baza je ažurna.");
}

main().catch((e) => {
  console.error("migrate: greška", e);
  process.exit(1);
});
