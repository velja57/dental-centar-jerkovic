"use client";

import { useState, useTransition } from "react";
import { Check, MessageCircle } from "lucide-react";
import { fmtNumber } from "@/lib/format";
import { addPlanItemAction, markPlanOfferedAction } from "@/lib/plan-actions";
import { SubmitButton } from "./SubmitButton";
import { FieldLabel } from "./ui";

/** Nova stavka plana: cena se popunjava iz cenovnika, faza grupiše radove (npr. 1. lečenje, 2. protetika). */
export function PlanItemForm({ planId, services, nextPhase }: { planId: number; services: { id: number; name: string; price: number }[]; nextPhase: number }) {
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [price, setPrice] = useState(0);
  const [qty, setQty] = useState(1);
  const [disc, setDisc] = useState(0);
  const total = Math.round(price * qty * (1 - disc / 100));
  return (
    <form action={addPlanItemAction} className="grid gap-3 sm:grid-cols-6">
      <input type="hidden" name="planId" value={planId} />
      <div className="sm:col-span-4">
        <FieldLabel htmlFor="pi-svc">Usluga iz cenovnika</FieldLabel>
        <select
          id="pi-svc"
          name="serviceId"
          className="input"
          value={serviceId ?? ""}
          onChange={(e) => {
            const id = e.target.value ? Number(e.target.value) : null;
            setServiceId(id);
            const s = services.find((x) => x.id === id);
            if (s) setPrice(s.price);
          }}
        >
          <option value="">— druga usluga (upišite opis) —</option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <FieldLabel htmlFor="pi-tooth">Zub</FieldLabel>
        <input id="pi-tooth" name="tooth" className="input" placeholder="npr. 36" />
      </div>
      {!serviceId && (
        <div className="sm:col-span-6">
          <FieldLabel htmlFor="pi-desc">Opis</FieldLabel>
          <input id="pi-desc" name="description" className="input" required />
        </div>
      )}
      <div>
        <FieldLabel htmlFor="pi-phase">Faza</FieldLabel>
        <input id="pi-phase" name="phase" type="number" min={1} max={9} className="input" defaultValue={nextPhase} />
      </div>
      <div className="sm:col-span-2">
        <FieldLabel htmlFor="pi-price">Cena (RSD)</FieldLabel>
        <input id="pi-price" name="unitPrice" type="number" min={0} className="input" value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} />
      </div>
      <div>
        <FieldLabel htmlFor="pi-qty">Kom.</FieldLabel>
        <input id="pi-qty" name="quantity" type="number" min={1} className="input" value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} />
      </div>
      <div className="sm:col-span-2">
        <FieldLabel htmlFor="pi-disc">Popust %</FieldLabel>
        <input
          id="pi-disc"
          name="discountPct"
          type="number"
          min={0}
          max={100}
          className="input"
          value={disc}
          onChange={(e) => setDisc(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
        />
      </div>
      <div className="flex items-center justify-between gap-3 sm:col-span-6">
        <p className="text-sm text-slate-600">
          Stavka: <strong className="text-base text-ink">{fmtNumber(total)} RSD</strong>
        </p>
        <SubmitButton>Dodaj u plan</SubmitButton>
      </div>
    </form>
  );
}

/** Šalje ponudu pacijentu preko WhatsApp-a (gotov tekst sa linkom) i označava plan kao poslat. */
export function SendOfferButton({ planId, href, sent }: { planId: number; href: string; sent: boolean }) {
  const [done, setDone] = useState(sent);
  const [, start] = useTransition();
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      onClick={() => {
        setDone(true);
        start(() => markPlanOfferedAction(planId));
      }}
      className="btn bg-[#25D366]/12 text-[#128C4B] hover:bg-[#25D366]/20"
    >
      {done ? <Check className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />} {done ? "Pošalji ponovo (WhatsApp)" : "Pošalji pacijentu (WhatsApp)"}
    </a>
  );
}
