// ILUSTRACIJA za deo „Izbeljivanje zuba“ na početnoj, dok ne stignu prave fotografije pacijenta (uz pisanu saglasnost).
// Pokretanje: node scripts/izbeljivanje-ilustracija.mjs → public/izbeljivanje/ilustracija-pre.webp i ilustracija-posle.webp
//
// Obe slike su ista Unsplash fotografija (besplatna Unsplash licenca dozvoljava izmene), isti isečak:
// - „posle“ je fotografija BEZ izmena;
// - „pre“ je ista fotografija u kojoj je samo zubima pomerena nijansa ka toplijoj, žućkastoj (oko A3.5).
// Zato se na sajtu uvek prikazuje oznaka „Ilustracija, nije fotografija pacijenta“ i nikad se ne predstavlja kao rezultat.
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const sharp = createRequire(path.join(root, "package.json"))("sharp");

const SOURCE = "https://images.unsplash.com/photo-1654373535457-383a0a4d00f9?w=1600&q=90&fm=jpg"; // 1600×2400
const OUT = path.join(root, "public", "izbeljivanje");
// Isečak 1600×1600 (1:1): od nosa do ispod usana, usta oko sredine
const CROP = { left: 0, top: 220, width: 1600, height: 1600 };
// Pomak nijanse zuba u Lab prostoru: tamnije i toplije
const SHIFT = { L: -8, a: 3.5, b: 15 };
// Otvor usta (ručno ocrtan na ovoj fotografiji, koordinate originala 1600×2400): van njega se ništa ne menja
const MOUTH = [
  [0, 80], [60, 100], [120, 118], [200, 135], [280, 155], [350, 170], [430, 200], [510, 228], [580, 262], [640, 295],
  [700, 325], [760, 350], [800, 385], [812, 412], [760, 448], [680, 466], [600, 460], [520, 446], [450, 432], [380, 418],
  [310, 392], [250, 352], [190, 306], [120, 272], [60, 250], [0, 232],
].map(([x, y]) => [x * 1.6, 600 + y * 1.6]);

const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) => Math.max(0, Math.min(255, Math.round((c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055) * 255)));
const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
const fi = (t) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27));
const smooth = (e0, e1, x) => {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

function toLab(r, g, b) {
  const R = lin(r), G = lin(g), B = lin(b);
  const fx = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047);
  const fy = f(0.2126 * R + 0.7152 * G + 0.0722 * B);
  const fz = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
function toRgb(L, a, b) {
  const fy = (L + 16) / 116;
  const X = fi(fy + a / 500) * 0.95047, Y = fi(fy), Z = fi(fy - b / 200) * 1.08883;
  return [gam(3.2406 * X - 1.5372 * Y - 0.4986 * Z), gam(-0.9689 * X + 1.8758 * Y + 0.0415 * Z), gam(0.0557 * X - 0.204 * Y + 1.057 * Z)];
}
function inMouth(x, y) {
  let c = false;
  for (let i = 0, j = MOUTH.length - 1; i < MOUTH.length; j = i++) {
    const [xi, yi] = MOUTH[i], [xj, yj] = MOUTH[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

const res = await fetch(SOURCE);
if (!res.ok) throw new Error(`Fotografija nije preuzeta: ${res.status}`);
const { data, info } = await sharp(Buffer.from(await res.arrayBuffer())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
if (W !== 1600 || H !== 2400) throw new Error(`Očekivana veličina 1600×2400, a stigla je ${W}×${H}`);

// 1) Meka maska zuba: u otvoru usta, svetli pikseli bez crvenog tona (usne i desni imaju a* oko 25–30, zubi ispod 15)
const mask = Buffer.alloc(W * H);
for (let y = 700; y < 1400; y++)
  for (let x = 0; x < 1320; x++) {
    if (!inMouth(x, y)) continue;
    const i = (y * W + x) * 3;
    const [L, a] = toLab(data[i], data[i + 1], data[i + 2]);
    mask[y * W + x] = Math.round(255 * smooth(22, 13, a) * smooth(28, 42, L));
  }
const soft = await sharp(mask, { raw: { width: W, height: H, channels: 1 } }).blur(2.2).extractChannel(0).raw().toBuffer();

// 2) Pomak nijanse samo na zubima; odsjaji ostaju beli, a već topli zubi u senci se ne „prežute“
const pre = Buffer.from(data);
for (let p = 0; p < W * H; p++) {
  const m = soft[p] / 255;
  if (m < 0.004) continue;
  const i = p * 3;
  const [L, a, b] = toLab(data[i], data[i + 1], data[i + 2]);
  const k = m * (1 - 0.75 * smooth(86, 95, L));
  const kb = k * (1 - 0.7 * smooth(6, 24, b));
  [pre[i], pre[i + 1], pre[i + 2]] = toRgb(L + SHIFT.L * k, a + SHIFT.a * kb, b + SHIFT.b * kb);
}

await mkdir(OUT, { recursive: true });
const save = (buf, name) =>
  sharp(buf, { raw: { width: W, height: H, channels: 3 } }).extract(CROP).webp({ quality: 86, smartSubsample: true }).toFile(path.join(OUT, name));
await save(pre, "ilustracija-pre.webp");
await save(data, "ilustracija-posle.webp");
console.log("Gotovo: public/izbeljivanje/ilustracija-pre.webp i ilustracija-posle.webp");
