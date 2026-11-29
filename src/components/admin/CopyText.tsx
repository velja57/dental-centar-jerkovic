"use client";

import { useState } from "react";
import { Check, Copy, Printer } from "lucide-react";

/** Dugme „Kopiraj“ za gotove tekstove (odgovori na recenzije, objave za Google profil). */
export function CopyText({ text, label = "Kopiraj" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard
          ?.writeText(text)
          .then(() => {
            setDone(true);
            setTimeout(() => setDone(false), 2000);
          })
          .catch(() => {});
      }}
      className="btn btn-sm btn-outline"
    >
      {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {done ? "Kopirano" : label}
    </button>
  );
}

export function PrintButton({ label = "Štampaj" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-brand print:hidden">
      <Printer className="h-4 w-4" /> {label}
    </button>
  );
}
