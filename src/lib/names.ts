// Poređenje imena bez obzira na kvačice, velika slova i razmake: „Jovana Petrovic“ (ukucano na telefonu)
// i „Jovana Petrović“ (uneto u ordinaciji) su ista osoba. Koristi se za pronalaženje postojećeg kartona
// (zajedno sa brojem telefona) i za pretragu u adminu.
const FOLD: [RegExp, string][] = [
  [/[čć]/g, "c"],
  [/š/g, "s"],
  [/ž/g, "z"],
  [/đ/g, "dj"],
];

export function foldName(v: string) {
  let out = v.toLocaleLowerCase("sr");
  for (const [re, to] of FOLD) out = out.replace(re, to);
  return out.replace(/\s+/g, " ").trim();
}

export function sameName(a: string, b: string) {
  return foldName(a) === foldName(b);
}
