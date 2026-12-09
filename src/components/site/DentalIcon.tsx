import type { DentalIconName } from "@/content/services";

/*
 * Sopstvene ikonice oblasti stomatologije (mreža 48×48, tanka linija). Delovi koji se pomeraju imaju svoju klasu:
 * na prelaz mišem preko kartice krunica sedne na zub, četkica četka, iskrice trepere, žica aparatića se zategne,
 * zubić se nasmeje (globals.css, „ico-*“). Sve linije imaju pathLength=1, pa se ikonica iscrtava kada uđe u ekran.
 */

const TOOTH =
  "M24 13.4c-2.6-1.9-5.1-2.8-7.9-2.8-5 0-8.4 3.8-8.4 9.2 0 3.5 1.3 6.1 2.3 9.2 1 3.2 1.3 6.9 2.2 10.1.6 2.2 1.6 3.5 3 3.5 1.9 0 2.5-1.8 3-4.3.6-3.1 1.4-6.4 3.9-6.4s3.3 3.3 3.9 6.4c.5 2.5 1.1 4.3 3 4.3 1.4 0 2.4-1.3 3-3.5.9-3.2 1.2-6.9 2.2-10.1 1-3.1 2.3-5.7 2.3-9.2 0-5.4-3.4-9.2-8.4-9.2-2.8 0-5.3.9-7.9 2.8z";

function P({ d, className }: { d: string; className?: string }) {
  return <path d={d} pathLength={1} className={className} />;
}

export function DentalIcon({ name, className = "h-6 w-6", strokeWidth }: { name: DentalIconName; className?: string; strokeWidth?: number }) {
  // Linija ostaje oko 1,3 px na ekranu bez obzira na veličinu (crtež je 48 jedinica, a ikonica je od 16 do 48 px)
  const px = Number(/(?:^|\s)h-(\d+(?:\.5)?)(?=\s|$)/.exec(className)?.[1] ?? 6) * 4;
  strokeWidth ??= +((1.3 * 48) / px).toFixed(2);
  return (
    <svg
      viewBox="0 0 48 48"
      className={`ico ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {name === "child" && (
        <>
          <P d={TOOTH} />
          <g className="ico-face">
            <P d="M19.2 21.4v.6" />
            <P d="M28.8 21.4v.6" />
            <P d="M19.5 26.2c2.6 2.6 6.4 2.6 9 0" />
          </g>
          <P className="ico-twinkle" d="M38.5 5.5c.4 2.1 1.4 3.1 3.5 3.5-2.1.4-3.1 1.4-3.5 3.5-.4-2.1-1.4-3.1-3.5-3.5 2.1-.4 3.1-1.4 3.5-3.5z" />
        </>
      )}

      {name === "shield" && (
        <g className="ico-brush" transform="rotate(-32 24 24)">
          <P d="M4.5 27.5h24.5a2 2 0 0 1 0 4H4.5a2 2 0 0 1 0-4z" />
          <P d="M31 26.2h11.5a2.5 2.5 0 0 1 2.5 2.5v1.6a2.5 2.5 0 0 1-2.5 2.5H31z" />
          <P d="M33 26.2v-5.2" />
          <P d="M36.3 26.2v-6" />
          <P d="M39.6 26.2v-6" />
          <P d="M42.9 26.2v-5.2" />
          <P d="M32 17.2c1.8-1.9 3.7-.6 5.4-1.9 1.7 1.3 3.6 0 5.4 1.9" />
        </g>
      )}

      {name === "braces" && (
        <>
          <P d="M8.5 12.5c0-2 1.6-3.5 3.6-3.5h5.3c2 0 3.6 1.5 3.6 3.5v12.4c0 6.2-1.7 13.1-6.2 13.1s-6.3-6.9-6.3-13.1z" />
          <P d="M26.9 12.5c0-2 1.6-3.5 3.6-3.5h5.3c2 0 3.6 1.5 3.6 3.5v12.4c0 6.2-1.7 13.1-6.2 13.1s-6.3-6.9-6.3-13.1z" />
          <rect x="12.2" y="17.6" width="5.6" height="6" rx="1.4" pathLength={1} />
          <rect x="30.6" y="17.6" width="5.6" height="6" rx="1.4" pathLength={1} />
          <P className="ico-wire" d="M3.5 20.6c7 .9 14 .9 20.5 0s13.5-.9 20.5 0" />
        </>
      )}

      {name === "sparkle" && (
        <>
          <P d={TOOTH} />
          <P d="M15.5 19.6c.5-2.3 1.9-3.6 4-4" />
          <g className="ico-twinkle">
            <P d="M38 3.5c.6 3.2 2.1 4.7 5.3 5.3-3.2.6-4.7 2.1-5.3 5.3-.6-3.2-2.1-4.7-5.3-5.3 3.2-.6 4.7-2.1 5.3-5.3z" />
          </g>
          <g className="ico-twinkle ico-twinkle-late">
            <P d="M42.5 17c.3 1.5 1 2.2 2.5 2.5-1.5.3-2.2 1-2.5 2.5-.3-1.5-1-2.2-2.5-2.5 1.5-.3 2.2-1 2.5-2.5z" />
          </g>
        </>
      )}

      {name === "filling" && (
        <>
          <P d={TOOTH} />
          <P className="ico-fill" d="M18.5 17.8c1.4 3.3 3.3 4.8 5.5 4.8s4.1-1.5 5.5-4.8z" />
        </>
      )}

      {name === "crown" && (
        <>
          <g className="ico-cap">
            <P d="M11 22.2c0-6.2 3.4-9.7 7.9-9.7 2.3 0 3.5 1 5.1 1s2.8-1 5.1-1c4.5 0 7.9 3.5 7.9 9.7z" />
          </g>
          <P d="M15 27.2h18c0 3.2-1 5.6-1.8 8.7-.7 2.8-1 6.3-3.2 6.3-1.8 0-2-2.9-2.5-5.3-.4-2-1-3.7-1.5-3.7s-1.1 1.7-1.5 3.7c-.5 2.4-.7 5.3-2.5 5.3-2.2 0-2.5-3.5-3.2-6.3-.8-3.1-1.8-5.5-1.8-8.7z" />
        </>
      )}

      {name === "implant" && (
        <>
          <g className="ico-cap">
            <P d="M13.5 12.6c0-2.7 2.3-4.6 5.2-4.6 1.9 0 3.5.8 5.3.8s3.4-.8 5.3-.8c2.9 0 5.2 1.9 5.2 4.6 0 2.8-1.6 4.7-3.7 5.7H17.2c-2.1-1-3.7-2.9-3.7-5.7z" />
          </g>
          <P d="M20.2 18.3h7.6v3.5h-7.6z" />
          <P d="M18.8 21.8h10.4L28 37.6 24 41.5l-4-3.9z" />
          <P d="M19.2 26.3h9.6" />
          <P d="M19.5 30.6h9" />
          <P d="M19.9 34.8h8.2" />
        </>
      )}
    </svg>
  );
}
