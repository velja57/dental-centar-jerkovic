// Adresa baze, ista za sajt (src/db/index.ts), izmene baze (scripts/migrate.mjs) i drizzle-kit.
// Lokalno: DATABASE_URL iz .env.local ili SQLite fajl. Na Vercelu: Turso iz integracije.
//
// Probne verzije (VERCEL_ENV=preview) koriste ISKLJUČIVO probnu bazu (PREVIEW_TURSO_*, baza
// dental-centar-preview-db). Prava baza je u Vercelu povezana i sa Preview okruženjem, a probni build
// pokreće izmene baze i prima termine; 9. 12. 2026. je tako probna grana izmenila pravu bazu.
// Zato bez probne baze probna verzija staje umesto da se vrati na pravu.

/** @param {Record<string, string | undefined>} [env] */
export function dbConfig(env = process.env) {
  if (env.VERCEL_ENV === "preview") {
    if (!env.PREVIEW_TURSO_DATABASE_URL) {
      throw new Error("Probna verzija nema svoju bazu (PREVIEW_TURSO_DATABASE_URL). Prava baza se na probnim verzijama ne koristi.");
    }
    return { url: env.PREVIEW_TURSO_DATABASE_URL, authToken: env.PREVIEW_TURSO_AUTH_TOKEN || undefined };
  }
  return {
    url: env.DATABASE_URL || env.TURSO_DATABASE_URL || "file:./data/dental.db",
    authToken: env.DATABASE_AUTH_TOKEN || env.TURSO_AUTH_TOKEN || undefined,
  };
}
