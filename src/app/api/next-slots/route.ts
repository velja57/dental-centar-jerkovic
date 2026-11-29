import { NextResponse, type NextRequest } from "next/server";
import { isPhoneOnly } from "@/content/clinic";
import { getNextSlots } from "@/lib/availability";

export const dynamic = "force-dynamic";

// GET /api/next-slots?usluga=prvi-pregled&n=3 — prvi slobodni termini (po jedan po danu) za brzo zakazivanje.
// Stranice su keširane, pa pregledač ovde uzima svež podatak; CDN ga čuva najviše 30 sekundi.
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("usluga") ?? "prvi-pregled";
  const n = Math.min(Math.max(Number(req.nextUrl.searchParams.get("n")) || 3, 1), 5);
  if (!/^[a-z0-9-]{2,80}$/.test(slug) || isPhoneOnly(slug)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const res = await getNextSlots(slug, n);
  return NextResponse.json(res, { headers: { "Cache-Control": "public, max-age=0, s-maxage=30" } });
}
