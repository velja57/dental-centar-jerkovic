// Dešifruje rezervnu kopiju baze (fajl iz Vercel Blob → backups/) u čitljiv JSON.
// Upotreba: BACKUP_KEY=... node scripts/backup-decrypt.mjs dental-centar-2026-12-01-xxxx.bin > kopija.json
import { createDecipheriv, createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

const file = process.argv[2];
const secret = process.env.BACKUP_KEY;
if (!file || !secret) {
  console.error("Upotreba: BACKUP_KEY=... node scripts/backup-decrypt.mjs <fajl.bin> > kopija.json");
  process.exit(1);
}
const buf = readFileSync(file);
if (buf.subarray(0, 5).toString() !== "DCJB1") throw new Error("Nepoznat format fajla");
const iv = buf.subarray(5, 17);
const tag = buf.subarray(17, 33);
const decipher = createDecipheriv("aes-256-gcm", createHash("sha256").update(secret).digest(), iv);
decipher.setAuthTag(tag);
const plain = gunzipSync(Buffer.concat([decipher.update(buf.subarray(33)), decipher.final()]));
process.stdout.write(plain);
