"use client";

import { useState } from "react";
import { PERMANENT, PRIMARY } from "@/lib/teeth";

export type ToothEntry = { kind: "done" | "planned"; text: string; date?: string };

/**
 * Grafički zubni karton: zub sa urađenim radom je zelen, sa planiranim narandžast (iz radova i planova
 * terapije, prema polju „Zub“). Klik na zub prikazuje njegovu istoriju.
 */
export function Odontogram({ teeth, child }: { teeth: Record<number, ToothEntry[]>; child: boolean }) {
  const [primary, setPrimary] = useState(child);
  const [sel, setSel] = useState<number | null>(null);
  const set = primary ? PRIMARY : PERMANENT;
  const entries = sel ? (teeth[sel] ?? []) : [];

  const Tooth = ({ n }: { n: number }) => {
    const list = teeth[n] ?? [];
    const done = list.some((e) => e.kind === "done");
    const planned = list.some((e) => e.kind === "planned");
    const color = done && planned ? "bg-gradient-to-b from-green-200 to-amber-200 border-amber-400" : done ? "bg-green-100 border-green-400" : planned ? "bg-amber-100 border-amber-400" : "bg-white border-slate-200";
    return (
      <button
        type="button"
        onClick={() => setSel(sel === n ? null : n)}
        aria-pressed={sel === n}
        aria-label={`Zub ${n}${list.length ? `, ${list.length} zapisa` : ""}`}
        className={`flex h-9 min-w-0 flex-1 items-center justify-center rounded-lg border text-[11px] font-bold tabular-nums transition sm:h-10 ${color} ${
          sel === n ? "ring-2 ring-brand-500 ring-offset-1" : "hover:border-brand-400"
        } ${list.length ? "text-ink" : "text-slate-400"}`}
      >
        {n}
      </button>
    );
  };

  const half = set.upper.length / 2;
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-3 text-slate-500">
          <span className="flex items-center gap-1">
            <span className="h-3 w-3 rounded border border-green-400 bg-green-100" /> urađeno
          </span>
          <span className="flex items-center gap-1">
            <span className="h-3 w-3 rounded border border-amber-400 bg-amber-100" /> planirano
          </span>
        </span>
        <span className="flex rounded-full border border-slate-200 p-0.5 font-bold">
          <button type="button" onClick={() => setPrimary(false)} aria-pressed={!primary} className={`rounded-full px-2.5 py-1 ${!primary ? "bg-brand-600 text-white" : "text-slate-500"}`}>
            Stalni
          </button>
          <button type="button" onClick={() => setPrimary(true)} aria-pressed={primary} className={`rounded-full px-2.5 py-1 ${primary ? "bg-brand-600 text-white" : "text-slate-500"}`}>
            Mlečni
          </button>
        </span>
      </div>
      <div className="grid gap-1.5">
        {[set.upper, set.lower].map((row, ri) => (
          <div key={ri} className={`flex gap-1 ${ri === 0 ? "border-b border-dashed border-slate-300 pb-1.5" : ""}`}>
            {row.map((n, i) => (
              <div key={n} className={`flex min-w-0 flex-1 ${i === half ? "border-l-2 border-slate-300 pl-1" : ""}`}>
                <Tooth n={n} />
              </div>
            ))}
          </div>
        ))}
      </div>
      {sel && (
        <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
          <p className="font-bold text-ink">Zub {sel}</p>
          {entries.length === 0 ? (
            <p className="mt-1 text-slate-500">Nema zapisa za ovaj zub.</p>
          ) : (
            <ul className="mt-1 grid gap-1">
              {entries.map((e, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span className={e.kind === "done" ? "text-ink" : "text-amber-800"}>
                    {e.kind === "planned" ? "Plan: " : ""}
                    {e.text}
                  </span>
                  {e.date && <span className="shrink-0 text-xs text-slate-500">{e.date}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
