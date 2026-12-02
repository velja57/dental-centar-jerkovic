"use client";

import { useState } from "react";
import { Award, Star } from "lucide-react";
import { LogoMark } from "@/components/site/Logo";
import { PrintButton } from "./CopyText";

/**
 * Diploma hrabrosti za decu (A5, položeno). Ime deteta se upisuje samo u pregledaču i ne čuva se nigde.
 * Polje može ostati prazno, pa se ime upiše rukom posle štampe (npr. unapred odštampan paket diploma).
 */
export function DiplomaEditor({ doctors, defaultDoctor, clinicName, today }: { doctors: string[]; defaultDoctor: string; clinicName: string; today: string }) {
  const [name, setName] = useState("");
  const [doctor, setDoctor] = useState(defaultDoctor);
  return (
    <>
      <style>{"@media print { @page { size: A5 landscape; margin: 0; } }"}</style>
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end print:hidden">
        <label className="block">
          <span className="mb-1 block text-[12px] font-semibold text-slate-500">Ime deteta (može i prazno, pa rukom)</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={32} placeholder="npr. Lazar" autoComplete="off" />
        </label>
        <label className="block">
          <span className="mb-1 block text-[12px] font-semibold text-slate-500">Potpisuje</span>
          <select className="input" value={doctor} onChange={(e) => setDoctor(e.target.value)}>
            {doctors.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
            <option value="">(bez imena, potpis rukom)</option>
          </select>
        </label>
        <PrintButton label="Štampaj diplomu" />
      </div>

      <div
        className="@container mx-auto mt-6 aspect-[210/148] w-full max-w-[210mm] print:fixed print:inset-0 print:mt-0 print:aspect-auto print:h-[148mm] print:w-[210mm] print:max-w-none"
        style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
      >
        <div className="relative flex h-full flex-col items-center justify-between overflow-hidden rounded-[2rem] border-[3px] border-dashed border-coral-300 bg-white px-[7cqw] py-[4.5cqw] text-center shadow-soft print:rounded-none print:shadow-none">
          <span aria-hidden="true" className="absolute -top-[10cqw] -left-[10cqw] h-[28cqw] w-[28cqw] rounded-full bg-coral-50" />
          <span aria-hidden="true" className="absolute -right-[8cqw] -bottom-[12cqw] h-[30cqw] w-[30cqw] rounded-full bg-brand-50" />

          <div className="relative flex items-center gap-[1.4cqw]">
            <LogoMark className="h-[5.5cqw] w-[5.5cqw]" />
            <span className="text-[2.2cqw] font-extrabold text-ink">{clinicName}</span>
          </div>

          <div className="relative flex flex-col items-center">
            <span className="flex h-[8cqw] w-[8cqw] items-center justify-center rounded-full bg-coral-100 text-coral-600">
              <Award className="h-[4.8cqw] w-[4.8cqw]" />
            </span>
            <p className="mt-[1.6cqw] text-[7cqw] leading-none font-extrabold tracking-tight text-coral-600">Diploma hrabrosti</p>
            <p className="mt-[2cqw] text-[1.8cqw] font-bold tracking-[0.2em] text-slate-500 uppercase">dodeljuje se</p>
            <p className="mt-[1.2cqw] min-h-[7.5cqw] font-extrabold tracking-tight min-w-[55cqw] border-b-2 border-dotted border-slate-300 pb-[0.6cqw] text-[6cqw] leading-tight text-ink">
              {name.trim()}
            </p>
            <p className="mt-[1.6cqw] text-[2.3cqw] text-slate-600">za hrabrost i lepo ponašanje kod zubara</p>
            <span className="mt-[1.4cqw] flex gap-[0.6cqw]" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-[3cqw] w-[3cqw] fill-amber-400 text-amber-400" />
              ))}
            </span>
          </div>

          <div className="relative grid w-full grid-cols-2 gap-[10cqw] text-[1.8cqw] text-slate-500">
            <div>
              <p className="min-h-[3cqw] border-b border-slate-300 pb-[0.4cqw] font-semibold text-ink">{today}</p>
              <p className="mt-[0.6cqw]">Datum</p>
            </div>
            <div>
              <p className="min-h-[3cqw] border-b border-slate-300 pb-[0.4cqw] font-semibold text-ink">{doctor}</p>
              <p className="mt-[0.6cqw]">Stomatolog</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
