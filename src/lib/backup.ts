import "server-only";
import { createCipheriv, createHash, randomBytes } from "node:crypto";
import { gzipSync } from "node:zlib";
import { del, list, put } from "@vercel/blob";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { audit } from "@/lib/audit";
import { nowInClinic } from "@/lib/time";

const TABLES = {
  doctors: schema.doctors,
  services: schema.services,
  patients: schema.patients,
  appointments: schema.appointments,
  treatments: schema.treatments,
  payments: schema.payments,
  schedules: schema.schedules,
  timeOff: schema.timeOff,
  treatmentPlans: schema.treatmentPlans,
  planItems: schema.planItems,
  contactLog: schema.contactLog,
  callbackRequests: schema.callbackRequests,
  auditLog: schema.auditLog,
  emailOutbox: schema.emailOutbox,
};

/** Cela baza kao JSON (za rezervnu kopiju i za preuzimanje iz admina). */
export async function exportAll() {
  const entries = await Promise.all(Object.entries(TABLES).map(async ([name, table]) => [name, await db.select().from(table)] as const));
  return { exportedAt: new Date().toISOString(), tables: Object.fromEntries(entries) };
}

/**
 * Šifrovanje AES-256-GCM ključem iz BACKUP_KEY: i kada bi fajl iz skladišta procurio, bez ključa je nečitljiv.
 * Format: "DCJB1" + iv (12 B) + tag (16 B) + šifrovan gzip JSON. Dešifrovanje: scripts/backup-decrypt.mjs.
 */
export function encryptBackup(json: string, secret: string) {
  const key = createHash("sha256").update(secret).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const body = Buffer.concat([cipher.update(gzipSync(json)), cipher.final()]);
  return Buffer.concat([Buffer.from("DCJB1"), iv, cipher.getAuthTag(), body]);
}

const KEEP = 30; // poslednjih 30 dnevnih kopija

/**
 * Dnevna rezervna kopija u privatnom Vercel Blob skladištu (pokreće je dnevni cron).
 * Potrebno na Vercelu: BLOB_READ_WRITE_TOKEN (Blob skladište povezano sa projektom) i BACKUP_KEY (tajni ključ).
 */
export async function runBackup(): Promise<{ ok: boolean; skipped?: string; name?: string; size?: number }> {
  const secret = process.env.BACKUP_KEY;
  if (!process.env.BLOB_READ_WRITE_TOKEN || !secret) return { ok: false, skipped: "BLOB_READ_WRITE_TOKEN ili BACKUP_KEY nije podešen" };
  try {
    const data = encryptBackup(JSON.stringify(await exportAll()), secret);
    const blob = await put(`backups/dental-centar-${nowInClinic().date}.bin`, data, {
      access: "private",
      addRandomSuffix: true,
      contentType: "application/octet-stream",
    });
    const { blobs } = await list({ prefix: "backups/" });
    const old = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt)).slice(KEEP);
    if (old.length) await del(old.map((b) => b.url));
    await audit(null, "backup", "backup", { detail: `${blob.pathname} (${Math.round(data.length / 1024)} KB)` });
    return { ok: true, name: blob.pathname, size: data.length };
  } catch (e) {
    console.error("backup", e);
    return { ok: false, skipped: String(e).slice(0, 200) };
  }
}
