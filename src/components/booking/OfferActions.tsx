"use client";

import { useState } from "react";
import { CircleCheck, LoaderCircle, MessageCircle, Phone, Printer } from "@/components/site/icons";
import { acceptOffer } from "@/lib/offer-actions";

export function OfferActions({
  token,
  canAccept,
  accepted,
  labels,
  telHref,
  phone,
  waHref,
}: {
  token: string;
  canAccept: boolean;
  accepted: boolean;
  labels: { accept: string; accepted: string; question: string; print: string; error: string };
  telHref: string;
  phone: string;
  waHref: string;
}) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">(accepted ? "done" : "idle");
  return (
    <div className="print:hidden">
      {state === "done" ? (
        <p role="status" className="flex items-start gap-2 rounded-2xl bg-green-50 p-4 font-semibold text-green-900">
          <CircleCheck className="mt-0.5 h-5 w-5 shrink-0" /> {labels.accepted}
        </p>
      ) : (
        canAccept && (
          <button
            type="button"
            disabled={state === "busy"}
            onClick={async () => {
              setState("busy");
              const res = await acceptOffer(token).catch(() => ({ ok: false as const }));
              setState(res.ok ? "done" : "error");
            }}
            className="btn btn-primary btn-lg w-full sm:w-auto"
          >
            {state === "busy" ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <CircleCheck className="h-5 w-5" />} {labels.accept}
          </button>
        )
      )}
      {state === "error" && <p className="mt-3 text-sm font-semibold text-red-700">{labels.error}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
        <span className="font-semibold text-slate-600">{labels.question}</span>
        <a href={telHref} className="btn btn-outline btn-sm">
          <Phone className="h-4 w-4" /> {phone}
        </a>
        <a href={waHref} target="_blank" rel="noopener" className="btn btn-sm bg-[#25D366]/12 text-[#128C4B]">
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
        <button type="button" onClick={() => window.print()} className="btn btn-ghost btn-sm">
          <Printer className="h-4 w-4" /> {labels.print}
        </button>
      </div>
    </div>
  );
}
