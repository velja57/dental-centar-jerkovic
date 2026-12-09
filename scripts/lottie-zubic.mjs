// Pravi public/lottie/zubic.json: Lottie animaciju zubića koji prati posetioca kroz sajt (ToothBuddy).
// Animacija se ne pušta sama: kadar prati koliko je strana skrolovana (0 = vrh, 120 = dno).
//   0–14   zubić je malo zamućen, sa par mrlja, neutralnog lica
//   6–96   četkica uleće, pere ga gore-dole, pojavljuje se pena, mrlje nestaju, zub postaje beo
//   96–120 četkica odlazi, zubić skoči od sreće, osmehne se široko, zarumeni se i zablista
// Pokretanje: node scripts/lottie-zubic.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const OP = 121;

const INK = "#0d1b33";
const B700 = "#1a4cd1";
const B600 = "#1f5ff5";
const B400 = "#6a9cff";
const B300 = "#9cc0ff";
const B200 = "#c6dbff";
const WHITE = "#ffffff";
const IVORY = "#f2ece0";
const STAIN = "#e2d4b2";
const BLUSH = "#ffb3a7";
const TONGUE = "#ff8a7a";

const hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => +(x / 255).toFixed(4)).concat(1);
};

const EASE = { o: { x: [0.33], y: [0] }, i: { x: [0.67], y: [1] } };
const LIN = { o: { x: [0], y: [0] }, i: { x: [1], y: [1] } };
/** Skok bez prelaza: vrednost ostaje do sledećeg kadra (da se pri zaustavljenom skrolu ne vide dva para očiju) */
const HOLD = "hold";

const st = (k) => ({ a: 0, k });
/** kfs: [[kadar, vrednost, ease?], ...]; poslednji kadar nema ease */
const val = (s) => (Array.isArray(s) ? s : [s]);
const anim = (kfs) => ({
  a: 1,
  // „e“ (krajnja vrednost) je suvišno za nove plejere, ali ga stariji čitaju
  k: kfs.map(([t, s, e = EASE], i) =>
    i === kfs.length - 1
      ? { t, s: val(s) }
      : e === HOLD
        ? { t, s: val(s), h: 1 }
        : { t, s: val(s), e: val(kfs[i + 1][1]), o: e.o, i: e.i },
  ),
});
const isProp = (x) => x && typeof x === "object" && !Array.isArray(x) && "a" in x;
const prop = (x) => (isProp(x) ? x : st(x));

/** SVG putanja (samo apsolutni M, L, C, Z) → Lottie oblik */
function path(d) {
  const tok = d.match(/[MLCZ]|-?\d*\.?\d+/g);
  let i = 0;
  const num = () => parseFloat(tok[i++]);
  const v = [];
  const ins = [];
  const outs = [];
  let cur = null;
  let closed = false;
  while (i < tok.length) {
    const c = tok[i++];
    if (c === "M" || c === "L") {
      cur = [num(), num()];
      v.push(cur);
      ins.push([0, 0]);
      outs.push([0, 0]);
    } else if (c === "C") {
      const c1 = [num(), num()];
      const c2 = [num(), num()];
      const p = [num(), num()];
      outs[outs.length - 1] = [c1[0] - cur[0], c1[1] - cur[1]];
      v.push(p);
      ins.push([c2[0] - p[0], c2[1] - p[1]]);
      outs.push([0, 0]);
      cur = p;
    } else if (c === "Z") {
      closed = true;
    } else {
      throw new Error(`Nepoznat token ${c} u ${d}`);
    }
  }
  if (closed && v.length > 1) {
    const a = v[0];
    const b = v[v.length - 1];
    if (Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6) {
      ins[0] = ins[ins.length - 1];
      v.pop();
      ins.pop();
      outs.pop();
    }
  }
  const r = (pts) => pts.map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)]);
  return { i: r(ins), o: r(outs), v: r(v), c: closed };
}

const sh = (d) => ({ ty: "sh", ks: st(path(d)) });
const shAnim = (kfs) => {
  const shapes = kfs.map(([t, d, e]) => [t, [path(d)], e]);
  const n = shapes[0][1][0].v.length;
  for (const s of shapes) if (s[1][0].v.length !== n) throw new Error("Oblici za prelaz moraju imati isti broj tačaka");
  return { ty: "sh", ks: anim(shapes) };
};
const el = (x, y, w, h) => ({ ty: "el", p: st([x, y]), s: st([w, h]) });
const rc = (x, y, w, h, r) => ({ ty: "rc", p: st([x, y]), s: st([w, h]), r: st(r) });
const fill = (c, o = 100) => ({ ty: "fl", c: isProp(c) ? c : st(hex(c)), o: prop(o), r: 1 });
const stroke = (c, w, o = 100) => ({ ty: "st", c: st(hex(c)), o: prop(o), w: st(w), lc: 2, lj: 2, ml: 4 });
const tr = ({ p = [0, 0], a = [0, 0], s = [100, 100], r = 0, o = 100 } = {}) => ({
  ty: "tr",
  p: prop(p),
  a: prop(a),
  s: prop(s),
  r: prop(r),
  o: prop(o),
  sk: st(0),
  sa: st(0),
});
/** Grupa: prvo oblici, pa potez (iznad), pa ispuna (ispod), transformacija na kraju */
const gr = (nm, items, t = {}) => ({ ty: "gr", nm, it: [...items, tr(t)] });

let ind = 0;
const layer = (nm, shapes, ks = {}) => ({
  ddd: 0,
  ind: ++ind,
  ty: 4,
  nm,
  sr: 1,
  ks: {
    o: prop(ks.o ?? 100),
    r: prop(ks.r ?? 0),
    p: prop(ks.p ?? [0, 0, 0]),
    a: prop(ks.a ?? [0, 0, 0]),
    s: prop(ks.s ?? [100, 100, 100]),
  },
  ao: 0,
  shapes,
  ip: 0,
  op: OP,
  st: 0,
  bm: 0,
});

// ——— Pranje: četkica ide levo-desno svakih 5 kadrova između 14. i 84. kadra ———
const STROKES = [];
for (let t = 14, k = 0; t <= 84; t += 5, k++) STROKES.push([t, k % 2 === 0 ? 116 : 86]);

// ——— Zub (telo, mrlje, sjaj, lice): ceo sloj se njiše uz četkicu i na kraju skoči ———
const TOOTH =
  "M100 60 C 86 52, 64 52, 56 66 C 48 80, 52 100, 58 116 C 62 128, 62 142, 66 156 C 69 166, 80 168, 84 158 " +
  "C 88 146, 90 136, 100 136 C 110 136, 112 146, 116 158 C 120 168, 131 166, 134 156 C 138 142, 138 128, 142 116 " +
  "C 148 100, 152 80, 144 66 C 136 52, 114 52, 100 60 Z";

const toothColor = anim([
  [0, hex(IVORY)],
  [24, hex(IVORY), LIN],
  [84, hex(WHITE)],
]);

const stains = [
  "M66 80 C 66 76, 74 75, 77 78 C 80 81, 76 86, 72 86 C 68 86, 66 84, 66 80 Z",
  "M121 76 C 123 72, 131 73, 131 78 C 131 82, 125 83, 122 81 C 120 80, 120 78, 121 76 Z",
  "M66 138 C 67 134, 74 135, 74 139 C 74 143, 69 144, 67 142 C 65 141, 65 140, 66 138 Z",
  "M126 136 C 127 133, 133 133, 133 137 C 133 141, 129 142, 127 140 C 125 139, 125 138, 126 136 Z",
].map((d, i) =>
  gr(`mrlja ${i + 1}`, [sh(d), fill(STAIN)], {
    o: anim([
      [0, 100],
      [22 + i * 12, 100, LIN],
      [44 + i * 12, 0],
    ]),
  }),
);

const MOUTH = [
  [0, "M90 116 C 95 118, 105 118, 110 116 C 105 119, 95 119, 90 116 Z"],
  [36, "M90 116 C 95 118, 105 118, 110 116 C 105 119, 95 119, 90 116 Z"],
  [72, "M88 114 C 94 119, 106 119, 112 114 C 106 121, 94 121, 88 114 Z"],
  [96, "M88 114 C 94 119, 106 119, 112 114 C 106 121, 94 121, 88 114 Z"],
  [106, "M84 111 C 92 113, 108 113, 116 111 C 114 128, 86 128, 84 111 Z"],
];

const face = [
  // Usta: potez iznad jezika, ispuna ispod (dve kopije istog oblika)
  gr("usta potez", [shAnim(MOUTH), stroke(INK, 4)]),
  gr("jezik", [el(100, 121, 12, 5), fill(TONGUE)], {
    o: anim([
      [0, 0],
      [100, 0],
      [106, 100],
    ]),
  }),
  gr("usta", [shAnim(MOUTH), fill(INK)]),
  gr("rumenilo", [el(74, 112, 13, 7), el(126, 112, 13, 7), fill(BLUSH)], {
    o: anim([
      [0, 0],
      [94, 0],
      [106, 80],
    ]),
  }),
  gr(
    "srećne oči",
    [sh("M79 98 C 82 91, 90 91, 93 98"), sh("M107 98 C 110 91, 118 91, 121 98"), stroke(INK, 4.5)],
    {
      o: anim([
        [0, 0, HOLD],
        [100, 100],
      ]),
    },
  ),
  gr(
    "oči",
    [
      gr("odsjaj", [el(84, 93, 3, 3), el(112, 93, 3, 3), fill(WHITE)]),
      gr("zenice", [el(86, 96, 9, 11), el(114, 96, 9, 11), fill(INK)]),
    ],
    {
      p: [100, 96],
      a: [100, 96],
      s: anim([
        [0, [100, 100]],
        [46, [100, 100]],
        [48, [100, 12]],
        [51, [100, 100]],
      ]),
      o: anim([
        [0, 100, HOLD],
        [100, 0],
      ]),
    },
  ),
];

const zub = layer(
  "zub",
  [
    gr("lice", face),
    gr("sjaj", [sh("M64 84 C 63 76, 67 69, 74 66"), stroke(B200, 3.5)]),
    gr("mrlje", stains),
    gr("telo", [sh(TOOTH), stroke(B700, 5), fill(toothColor)]),
  ],
  {
    a: [100, 166, 0],
    p: anim([
      [0, [100, 166, 0]],
      [98, [100, 166, 0]],
      [101, [100, 166, 0]],
      [105, [100, 156, 0]],
      [110, [100, 166, 0]],
      [120, [100, 166, 0]],
    ]),
    r: anim([
      [0, 0],
      ...STROKES.map(([t, x]) => [t, x > 100 ? 2.5 : -2.5]),
      [92, 0],
    ]),
    s: anim([
      [0, [100, 100, 100]],
      [98, [100, 100, 100]],
      [101, [107, 93, 100]],
      [105, [96, 105, 100]],
      [110, [103, 97, 100]],
      [114, [100, 100, 100]],
    ]),
  },
);

// ——— Četkica: vrh vlakana je u (0, 0), drška ide gore desno ———
const cetkica = layer(
  "četkica",
  [
    gr("vlakna", [
      sh("M-9 -12 L -9 -1"),
      sh("M-3 -12 L -3 -1"),
      sh("M3 -12 L 3 -1"),
      sh("M9 -12 L 9 -1"),
      stroke(B200, 2),
    ]),
    gr("četina", [rc(0, -6.5, 30, 13, 3), stroke(B300, 2.5), fill(WHITE)]),
    gr("drška šara", [rc(52, -19, 18, 4, 2), fill(B300)]),
    gr("drška", [rc(0, -17, 36, 10, 5), rc(42, -19, 62, 9, 4.5), fill(B600)]),
  ],
  {
    p: anim([
      [0, [250, 52, 0]],
      [6, [250, 52, 0]],
      ...STROKES.map(([t, x]) => [t, [x, 52, 0]]),
      [86, [116, 52, 0]],
      [96, [260, 40, 0]],
    ]),
    r: anim([
      [0, -12],
      ...STROKES.map(([t, x]) => [t, x > 100 ? -16 : -8]),
      [96, -20],
    ]),
    o: anim([
      [0, 0],
      [6, 0],
      [11, 100],
      [90, 100],
      [96, 0],
    ]),
  },
);

// ——— Pena: mehurići rastu dok traje pranje, pa pucaju ———
const BUBBLES = [
  [72, 50, 9],
  [84, 40, 7],
  [118, 40, 8],
  [131, 49, 6],
  [100, 33, 6],
  [61, 62, 5],
  [141, 61, 5],
];
const pena = layer(
  "pena",
  BUBBLES.map(([x, y, r], i) => {
    const t0 = 18 + i * 4;
    return gr(`mehur ${i + 1}`, [el(0, 0, r * 2, r * 2), stroke(B300, 2), fill(WHITE)], {
      p: anim([
        [0, [x, y + 4]],
        [t0, [x, y + 4]],
        [86, [x, y - 4]],
      ]),
      s: anim([
        [0, [0, 0]],
        [t0, [0, 0]],
        [t0 + 5, [118, 118]],
        [t0 + 9, [100, 100]],
        [82 + (i % 3) * 2, [100, 100]],
        [88 + (i % 3) * 2, [0, 0]],
      ]),
    });
  }),
);

// ——— Sjaj na kraju: četvorokrake zvezdice ———
const STAR = "M0 -10 C 1.2 -2.6, 2.6 -1.2, 10 0 C 2.6 1.2, 1.2 2.6, 0 10 C -1.2 2.6, -2.6 1.2, -10 0 C -2.6 -1.2, -1.2 -2.6, 0 -10 Z";
const SPARKS = [
  [158, 60, 13, B400],
  [44, 90, 9, B300],
  [152, 136, 8, B400],
  [58, 38, 7, B300],
];
const sjaj = layer(
  "zvezdice",
  SPARKS.map(([x, y, r, c], i) => {
    const t0 = 96 + i * 3;
    const k = r * 10;
    return gr(`zvezdica ${i + 1}`, [sh(STAR), fill(c)], {
      p: [x, y],
      s: anim([
        [0, [0, 0]],
        [t0, [0, 0]],
        [t0 + 6, [k * 1.25, k * 1.25]],
        [t0 + 11, [k, k]],
      ]),
      r: anim([
        [0, 0],
        [t0, 0, LIN],
        [120, 45],
      ]),
    });
  }),
);

const lottie = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: OP,
  w: 200,
  h: 200,
  nm: "Zubić",
  ddd: 0,
  assets: [],
  // Prvi sloj se crta na vrhu
  layers: [sjaj, pena, cetkica, zub],
  markers: [],
};

mkdirSync("public/lottie", { recursive: true });
const json = JSON.stringify(lottie);
writeFileSync("public/lottie/zubic.json", json);
console.log(`public/lottie/zubic.json: ${(json.length / 1024).toFixed(1)} KB`);
