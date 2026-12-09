// Izmene baze (nove tabele i kolone), redom i samo jednom. Pokreće se pri svakoj objavi na Vercelu
// (npm run build) i lokalno: npm run db:migrate. Već urađene izmene se preskaču (tabela schema_migrations),
// pa je skriptu bezbedno pokrenuti više puta. Postojeći podaci se nikad ne brišu.
// Uz svaku izmenu ovde, ista kolona/tabela se dodaje i u src/db/schema.ts.
import { createClient } from "@libsql/client";
import { dbConfig } from "../src/db/url.mjs";

// Probni build (VERCEL_ENV=preview) menja samo probnu bazu, nikad pravu (vidi src/db/url.mjs)
const { url, authToken } = dbConfig();
// Samo ime baze (bez tokena), da se u dnevniku builda vidi koja baza se menja
console.log(`migrate: baza ${url.startsWith("file:") ? "lokalni fajl" : new URL(url).host.split(".")[0]}`);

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
  {
    // Planovi terapije (ponuda pacijentu sa linkom za prihvatanje) i stavke po fazama
    id: "004-treatment-plans",
    steps: [
      {
        sql: "CREATE TABLE IF NOT EXISTS treatment_plans (id INTEGER PRIMARY KEY AUTOINCREMENT, patient_id INTEGER NOT NULL REFERENCES patients(id), doctor_id INTEGER REFERENCES doctors(id), token TEXT NOT NULL UNIQUE, title TEXT NOT NULL, note TEXT, status TEXT NOT NULL DEFAULT 'draft', valid_until TEXT, offered_at TEXT, decided_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT)",
      },
      { sql: "CREATE INDEX IF NOT EXISTS treatment_plans_patient_idx ON treatment_plans (patient_id)" },
      {
        sql: "CREATE TABLE IF NOT EXISTS plan_items (id INTEGER PRIMARY KEY AUTOINCREMENT, plan_id INTEGER NOT NULL REFERENCES treatment_plans(id), phase INTEGER NOT NULL DEFAULT 1, service_id INTEGER REFERENCES services(id), description TEXT NOT NULL, tooth TEXT, quantity INTEGER NOT NULL DEFAULT 1, unit_price INTEGER NOT NULL DEFAULT 0, discount_pct INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL DEFAULT 0, treatment_id INTEGER REFERENCES treatments(id), sort_order INTEGER NOT NULL DEFAULT 0)",
      },
      { sql: "CREATE INDEX IF NOT EXISTS plan_items_plan_idx ON plan_items (plan_id)" },
    ],
  },
  {
    // Lista za pozivanje: šta je dogovoreno u razgovoru (da isti pacijent ne bude zvan dva puta)
    id: "005-contact-log",
    steps: [
      {
        sql: "CREATE TABLE IF NOT EXISTS contact_log (id INTEGER PRIMARY KEY AUTOINCREMENT, patient_id INTEGER NOT NULL REFERENCES patients(id), reason TEXT NOT NULL, outcome TEXT NOT NULL, note TEXT, doctor_id INTEGER, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
      },
      { sql: "CREATE INDEX IF NOT EXISTS contact_log_patient_idx ON contact_log (patient_id, created_at)" },
    ],
  },
  {
    // Evidencija pristupa i izmena (ko je otvarao ili menjao karton): zdravstveni podaci
    id: "006-audit-log",
    steps: [
      {
        sql: "CREATE TABLE IF NOT EXISTS audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, doctor_id INTEGER, action TEXT NOT NULL, entity TEXT NOT NULL, entity_id INTEGER, patient_id INTEGER, detail TEXT, ip TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
      },
      { sql: "CREATE INDEX IF NOT EXISTS audit_log_created_idx ON audit_log (created_at)" },
      { sql: "CREATE INDEX IF NOT EXISTS audit_log_patient_idx ON audit_log (patient_id, created_at)" },
    ],
  },
  {
    // Saglasnost pri online zakazivanju (verzija teksta politike privatnosti i vreme) i izvor posete
    id: "007-consent-and-source",
    steps: [
      { addColumn: ["appointments", "consent_version", "TEXT"] },
      { addColumn: ["appointments", "consent_at", "TEXT"] },
      { addColumn: ["appointments", "src_source", "TEXT"] },
      { addColumn: ["appointments", "src_medium", "TEXT"] },
      { addColumn: ["appointments", "src_campaign", "TEXT"] },
      { addColumn: ["appointments", "src_referrer", "TEXT"] },
      { addColumn: ["patients", "anonymized_at", "TEXT"] },
    ],
  },
  {
    // Odobrenja medicinskog sadržaja (stranice tretmana): ko je odobrio, kada i koju verziju teksta
    id: "008-content-approvals",
    steps: [
      {
        sql: "CREATE TABLE IF NOT EXISTS content_approvals (key TEXT PRIMARY KEY, doctor_id INTEGER NOT NULL, content_hash TEXT NOT NULL, approved_at TEXT NOT NULL DEFAULT (datetime('now')))",
      },
    ],
  },
  {
    // Nalozi pacijenata (Klub Osmeh): prijava brojem telefona i lozinkom; pacijenti (i članovi porodice) se vezuju za nalog
    id: "009-patient-accounts",
    steps: [
      {
        sql: "CREATE TABLE IF NOT EXISTS patient_accounts (id INTEGER PRIMARY KEY AUTOINCREMENT, phone TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, display_name TEXT NOT NULL, marketing_opt_in INTEGER NOT NULL DEFAULT 0, marketing_opt_in_at TEXT, last_login_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
      },
      { addColumn: ["patients", "account_id", "INTEGER"] },
      { sql: "CREATE INDEX IF NOT EXISTS patients_account_idx ON patients (account_id)" },
    ],
  },
  {
    // Ispravka imena dečjeg stomatologa (potvrđeno 7. 12. 2026). Menja se samo ime koje se prikazuje; slug i
    // korisničko ime ostaju, a ako je ime već promenjeno u admin panelu, ne dira se.
    id: "010-ime-ana-jovanovic",
    steps: [{ sql: "UPDATE doctors SET name = 'Ana Jovanović' WHERE slug = 'jovana-jovanovic' AND name = 'Jovana Jovanović'" }],
  },
  {
    // Korisničko ime i interna oznaka prate ispravljeno ime (7. 12. 2026). Lozinka, termini i pacijenti ostaju isti
    // (vezani su za id doktora). Ako bi „ana“ već postojala, red se preskače, da objava ne stane.
    id: "011-korisnik-ana",
    steps: [
      { sql: "UPDATE doctors SET username = 'ana' WHERE username = 'jovana' AND NOT EXISTS (SELECT 1 FROM doctors WHERE username = 'ana')" },
      {
        sql: `UPDATE services SET doctor_slugs = REPLACE(doctor_slugs, '"jovana-jovanovic"', '"ana-jovanovic"') WHERE NOT EXISTS (SELECT 1 FROM doctors WHERE slug = 'ana-jovanovic')`,
      },
      { sql: "UPDATE doctors SET slug = 'ana-jovanovic' WHERE slug = 'jovana-jovanovic' AND NOT EXISTS (SELECT 1 FROM doctors WHERE slug = 'ana-jovanovic')" },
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
