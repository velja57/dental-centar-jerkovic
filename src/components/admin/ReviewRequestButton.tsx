"use client";

import { useState, useTransition } from "react";
import { Check, MessageCircle } from "lucide-react";
import { markReviewRequestAction } from "@/lib/admin-actions";

/**
 * Otvara WhatsApp sa gotovom molbom za Google recenziju i beleži da je molba poslata
 * (da isti pacijent ne dobije molbu ponovo u narednih 12 meseci).
 */
export function ReviewRequestButton({ appointmentId, href, sentAt, compact = false }: { appointmentId: number; href: string; sentAt: string | null; compact?: boolean }) {
  const [sent, setSent] = useState(!!sentAt);
  const [, start] = useTransition();
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      onClick={() => {
        setSent(true);
        start(() => markReviewRequestAction(appointmentId));
      }}
      className={`btn btn-sm ${sent ? "bg-slate-100 text-slate-600" : "bg-[#25D366]/12 text-[#128C4B] hover:bg-[#25D366]/20"}`}
    >
      {sent ? <Check className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
      {compact ? (sent ? "Poslato" : "WhatsApp") : sent ? "Molba poslata (pošalji ponovo)" : "Zamoli za recenziju (WhatsApp)"}
    </a>
  );
}
