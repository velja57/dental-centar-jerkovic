// Oznake zuba po FDI sistemu (kako se piše u ordinaciji): prva cifra je kvadrant, druga zub.
// Stalni zubi: 11–18, 21–28, 31–38, 41–48; mlečni: 51–55, 61–65, 71–75, 81–85.

export const PERMANENT = {
  upper: [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28],
  lower: [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38],
};
export const PRIMARY = {
  upper: [55, 54, 53, 52, 51, 61, 62, 63, 64, 65],
  lower: [85, 84, 83, 82, 81, 71, 72, 73, 74, 75],
};

export function isTooth(n: number) {
  const q = Math.floor(n / 10);
  const t = n % 10;
  return (q >= 1 && q <= 4 && t >= 1 && t <= 8) || (q >= 5 && q <= 8 && t >= 1 && t <= 5);
}

/** „36“, „36, 37“, „11-13“, „zub 46“ → [36], [36, 37], [11, 12, 13], [46]. Nepoznat tekst → []. */
export function parseTeeth(text: string | null | undefined): number[] {
  if (!text) return [];
  const out = new Set<number>();
  for (const m of text.matchAll(/\b([1-8][1-8])\s*[-–]\s*([1-8][1-8])\b/g)) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (Math.floor(a / 10) === Math.floor(b / 10)) {
      for (let n = Math.min(a, b); n <= Math.max(a, b); n++) if (isTooth(n)) out.add(n);
    }
  }
  for (const m of text.matchAll(/\b([1-8][1-8])\b/g)) {
    const n = Number(m[1]);
    if (isTooth(n)) out.add(n);
  }
  return [...out];
}
