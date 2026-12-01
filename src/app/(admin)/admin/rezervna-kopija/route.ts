import { gzipSync } from "node:zlib";
import { audit } from "@/lib/audit";
import { getSession } from "@/lib/auth";
import { exportAll } from "@/lib/backup";
import { nowInClinic } from "@/lib/time";

export const dynamic = "force-dynamic";

/** Ručna rezervna kopija cele baze (gzip JSON), samo za administratora. Svako preuzimanje se beleži. */
export async function GET() {
  const s = await getSession();
  if (!s || s.role !== "admin") return new Response("Forbidden", { status: 403 });
  const body = gzipSync(JSON.stringify(await exportAll()));
  await audit(s, "export", "backup", { detail: `ručno preuzimanje (${Math.round(body.length / 1024)} KB)` });
  return new Response(body, {
    headers: {
      "Content-Type": "application/gzip",
      "Content-Disposition": `attachment; filename="dental-centar-kopija-${nowInClinic().date}.json.gz"`,
      "Cache-Control": "no-store",
    },
  });
}
