// 3D ohne Bibliothek: Würfel aus Flächennetzen falten und Bauklötze zeichnen.
// Die Rechnung läuft auch in Node (Tests), gezeichnet wird als SVG.
// Achsen: x nach rechts, y nach hinten, z nach oben.

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mul = (a, k) => a.map((x) => x * k);
const rad = (x) => x * Math.PI / 180;

// ---- Kamera: yaw dreht um die Hochachse, pitch hebt sie an (90 = von oben)

export const SCHRAEG = { yaw: -36, pitch: 30 };
export const BLICK = {
  oben: { yaw: 0, pitch: 90, text: 'von oben' },
  rechts: { yaw: -90, pitch: 0, text: 'von rechts' },
  hinten: { yaw: -180, pitch: 0, text: 'von hinten' },
};
export function camera({ yaw, pitch }) {
  const c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw)), cp = Math.cos(rad(pitch)), sp = Math.sin(rad(pitch));
  return ([x, y, z]) => { const a = x * c - y * s, b = x * s + y * c; return [a, -(z * cp + b * sp), z * sp - b * cp]; }; // rechts, unten, Nähe
}

// ---- Alle 24 Drehungen eines Würfels

export const DREHUNG = [];
for (const p of [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0], [1, 0, 2]]) for (let m = 0; m < 8; m++) {
  const sign = [m & 1, m & 2, m & 4].map((x) => (x ? -1 : 1)), even = [[0, 1, 2], [1, 2, 0], [2, 0, 1]].some((e) => e.join() === p.join());
  if (sign[0] * sign[1] * sign[2] * (even ? 1 : -1) === 1) DREHUNG.push((v) => p.map((k, i) => sign[i] * v[k]));
}

// ---- Flächennetz: ['.0..', '1234', '.5..'], jede Ziffer ist eine Fläche

export function falten(netz, grad) {
  const cells = new Map();
  netz.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') cells.set(`${x},${y}`, Number(ch)); }));
  const c = Math.cos(rad(grad)), s = Math.sin(rad(grad)), done = new Map(), root = netz.flatMap((r, y) => [...r].map((ch, x) => [ch, x, y])).find(([ch]) => ch === '2');
  const walk = (x, y, f) => {
    done.set(`${x},${y}`, { ...f, i: cells.get(`${x},${y}`) });
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const key = `${x + dx},${y + dy}`;
      if (!cells.has(key) || done.has(key)) continue;
      // An der gemeinsamen Kante nach unten klappen, die bedruckte Seite bleibt außen.
      const e = dx ? mul(f.u, dx) : mul(f.v, dy), e2 = add(mul(e, c), f.n, -s), n = add(mul(f.n, c), e, s);
      const u = dx ? mul(e2, dx) : f.u, v = dy ? mul(e2, dy) : f.v;
      const o = dx > 0 ? add(f.o, f.u) : dy > 0 ? add(f.o, f.v) : add(f.o, e2);
      walk(x + dx, y + dy, { o, u, v, n });
    }
  };
  walk(root[1], root[2], { o: [root[1], -root[2], 0], u: [1, 0, 0], v: [0, -1, 0], n: [0, 0, 1] });
  return [...done.values()];
}
const mitte = (f) => add(add(f.o, f.u, 0.5), f.v, 0.5);
function gedreht(netz, r) {
  const faces = falten(netz, 90), m = mul(faces.map(mitte).reduce((a, b) => add(a, b)), 1 / 6), R = DREHUNG[r];
  return faces.map((f) => ({ i: f.i, o: R(add(f.o, m, -1)), u: R(f.u), v: R(f.v), n: R(f.n) }));
}

// Die drei sichtbaren Seiten eines Würfels: vorne, rechts, oben
export function ecke(netz, { r, tausch }) {
  const f = gedreht(netz, r), at = (n) => f.find((x) => x.n.every((v, i) => Math.abs(v - n[i]) < 1e-6)).i;
  return [[0, -1, 0], [1, 0, 0], [0, 0, 1]].map((n) => (tausch ? tausch[at(n)] : at(n)));
}
const rund = ([a, b, c]) => [[a, b, c], [b, c, a], [c, a, b]].map((x) => x.join('')).sort()[0];
// Kann dieser Würfel aus dem Netz entstehen?
export function passt(netz, opt) {
  const real = new Set(DREHUNG.map((_, r) => rund(ecke(netz, { r }))));
  return real.has(rund(ecke(netz, opt)));
}

// ---- Bauklötze: '0001 1002' = x, y, z, Farbe

export const klotz = (text) => text.split(' ').map((b) => [...b].map(Number));

// Was man flach von einer Seite sieht, Reihen von oben nach unten, Punkt = leer
export function ansicht(text, blick) {
  const list = klotz(text), out = new Map(), [w, d, h] = [0, 1, 2].map((i) => Math.max(...list.map((b) => b[i])) + 1);
  const [cols, rows] = blick === 'oben' ? [w, d] : blick === 'rechts' ? [d, h] : [w, h];
  for (const [x, y, z, c] of list) {
    const [col, row, near] = blick === 'oben' ? [x, d - 1 - y, z] : blick === 'rechts' ? [y, h - 1 - z, x] : [w - 1 - x, h - 1 - z, y];
    const key = `${col},${row}`;
    if (!out.has(key) || out.get(key)[0] < near) out.set(key, [near, c]);
  }
  return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => out.get(`${c},${r}`)?.[1] ?? '.').join('')).join('/');
}

// Gedreht und wieder an die Ecke geschoben, immer gleich sortiert
export function drehen(text, r) {
  const list = klotz(text).map(([x, y, z, c]) => [...DREHUNG[r]([x, y, z]), c]), min = [0, 1, 2].map((i) => Math.min(...list.map((b) => b[i])));
  return list.map((b) => b.map((v, i) => (i < 3 ? v - min[i] : v)).join('')).sort().join(' ');
}
export const spiegeln = (text) => drehen(klotz(text).map(([x, y, z, c]) => `${9 - x}${y}${z}${c}`).join(' '), DREHUNG.findIndex((R) => R([1, 2, 3]).join() === '1,2,3'));

const SEITEN = [
  { n: [0, -1, 0], o: [0, 0, 1], u: [1, 0, 0], v: [0, 0, -1] }, { n: [0, 1, 0], o: [1, 1, 1], u: [-1, 0, 0], v: [0, 0, -1] },
  { n: [1, 0, 0], o: [1, 0, 1], u: [0, 1, 0], v: [0, 0, -1] }, { n: [-1, 0, 0], o: [0, 1, 1], u: [0, -1, 0], v: [0, 0, -1] },
  { n: [0, 0, 1], o: [0, 1, 1], u: [1, 0, 0], v: [0, -1, 0] }, { n: [0, 0, -1], o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0] },
];
export function klotzSeiten(text) {
  const list = klotz(text), has = new Set(list.map((b) => b.slice(0, 3).join()));
  return list.flatMap(([x, y, z, c], block) => SEITEN.filter((s) => !has.has(add([x, y, z], s.n).join())).map((s) => ({ ...s, o: add([x, y, z], s.o), c, block, m: [x + 0.5, y + 0.5, z + 0.5] })));
}

// ---- Zeichnen

export const FARBEN = ['#f4f5fa', '#ff5d4a', '#ffc93d', '#3a9dff', '#3ed598', '#b792ff'];
const SEITE = ['#ff7a5c', '#ffd257', '#5fe0a8', '#5bb9ff', '#ff9bcb', '#c3a6ff'];
export const BILDER = { mampf: ['🍕', '🍉', '🍩', '🥑', '🍓', '🧀'], party: ['👻', '🤖', '👽', '💩', '🎃', '🤡'], kram: ['⚽', '🎸', '🚀', '🎩', '🔥', '🌵'], zoo: ['🐼', '🦁', '🐢', '🦄', '🐝', '🦈'] };

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const dunkel = (h, k) => `rgb(${hex(h).map((x) => Math.round(x * k)).join(' ')})`;
const fix = (x) => +(x * 100).toFixed(1);
// Licht kommt von links oben vorne, aus Sicht der Kamera
const hell = (cam, n) => { const [x, y, z] = cam(n); return 0.5 + 0.5 * Math.max(0, Math.min(1, 0.2 - 0.36 * x - 0.62 * y + 0.52 * z)); };

function flaeche(cam, { o, u, v, n }, fill, text, back) {
  const p = [o, add(o, u), add(add(o, u), v), add(o, v)].map(cam), [a, b, , d] = p, front = cam(n)[2] > 1e-4;
  if (!front && !back) return '';
  let s = `<path d="M${p.map((q) => `${fix(q[0])} ${fix(q[1])}`).join('L')}Z" fill="${front ? dunkel(fill, hell(cam, n)) : '#3a3f52'}"/>`;
  if (front && text) s += `<text transform="matrix(${[b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1]].map((x) => +x.toFixed(4)).join(' ')} ${fix(a[0])} ${fix(a[1])})" x="50" y="54" font-size="62" text-anchor="middle" dominant-baseline="central">${text}</text>`;
  return s;
}
const box = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
const rahmen = (b, w = b.w, h = b.h) => [b.x - w / 2 - 0.12, b.y - h / 2 - 0.12, w + 0.24, h + 0.24].map(fix).join(' ');
const ecken = (f) => [f.o, add(f.o, f.u), add(add(f.o, f.u), f.v), add(f.o, f.v)];

// Jede Funktion gibt { view, html } zurück, das passt direkt in ein <svg>.
export function netzBild(p, t = 0, dreh = 0) {
  const bilder = BILDER[p.bilder], faces = falten(p.netz, 90 * t), cam = camera({ yaw: -36 * t + dreh, pitch: 90 - 60 * t });
  const flat = box(falten(p.netz, 0).flatMap(ecken).map(camera(BLICK.oben))), b = box(faces.flatMap(ecken).map(cam));
  const html = faces.map((f) => [cam(mitte(f))[2], flaeche(cam, f, SEITE[f.i], bilder[f.i], t < 0.999)]).sort((x, y) => x[0] - y[0]).map((x) => x[1]).join('');
  const k = (a, z) => a + (z - a) * t;
  return { view: rahmen(b, k(flat.w, 2.6), k(flat.h, 1.9)), html };
}
export function wuerfelBild(p, opt) {
  const cam = camera(SCHRAEG), faces = gedreht(p.netz, opt.r), of = (i) => (opt.tausch ? opt.tausch[i] : i);
  return { view: rahmen(box(faces.flatMap(ecken).map(cam))), html: faces.map((f) => flaeche(cam, f, SEITE[of(f.i)], BILDER[p.bilder][of(f.i)])).join('') };
}
export function klotzBild(text, blick = SCHRAEG, { boden = false, fest = false } = {}) {
  const list = klotz(text), cam = camera(blick), size = [0, 1, 2].map((i) => Math.max(...list.map((b) => b[i])) + 1), m = mul(size, 0.5);
  const faces = klotzSeiten(text).sort((a, b) => cam(a.m)[2] - cam(b.m)[2]), [w, d] = size;
  let html = '', pts = faces.flatMap(ecken).map(cam);
  if (boden) {
    const rand = 0.3, f = { o: [-rand, d + rand, 0], u: [w + 2 * rand, 0, 0], v: [0, -d - 2 * rand, 0], n: [0, 0, 1] };
    html += flaeche(cam, f, '#3b3560', '');
    pts = pts.concat(ecken(f).map(cam));
    const schrift = (o, u, v, t) => { const [a, b, c] = [o, add(o, u), add(o, v)].map(cam); if (cam([0, 0, 1])[2] < 0.05) return; html += `<text transform="matrix(${[b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1]].map((x) => +x.toFixed(4)).join(' ')} ${fix(a[0])} ${fix(a[1])})" font-size="40" font-weight="800" fill="#f4f5fa" text-anchor="middle" dominant-baseline="central">${t}</text>`; pts.push(cam(add(o, v, 0.35)), cam(add(o, u, 0.8)), cam(add(o, u, -0.8))); };
    schrift([w / 2, -rand - 0.32, 0], [1, 0, 0], [0, -1, 0], 'VORNE');
    schrift([w + rand + 0.32, d / 2, 0], [0, 1, 0], [1, 0, 0], 'RECHTS');
  }
  html += faces.map((f) => flaeche(cam, f, FARBEN[f.c]).replace('/>', ' stroke="#0b0d15" stroke-width="5" stroke-linejoin="round"/>')).join('');
  // fest: Rahmen bleibt beim Drehen gleich groß
  if (fest) { const r = Math.hypot(...size) + (boden ? 1 : 0.1), c = cam(m); return { view: rahmen({ x: c[0], y: c[1] }, r, r * 0.86), html }; }
  return { view: rahmen(box(pts)), html };
}
export function flachBild(text) {
  const rows = text.split('/');
  return { view: rahmen({ x: rows[0].length / 2, y: rows.length / 2, w: rows[0].length, h: rows.length }),
    html: rows.flatMap((r, y) => [...r].map((c, x) => (c === '.' ? '' : `<rect x="${x * 100}" y="${y * 100}" width="100" height="100" fill="${FARBEN[c]}" stroke="#0b0d15" stroke-width="5"/>`))).join('') };
}

// Welche Klötze sieht man schräg von vorne? Für die Auswahl der Figuren: Nichts darf versteckt sein.
export function sichtbar(text, blick = SCHRAEG) {
  const cam = camera(blick), list = klotz(text), n = list.map(() => 0), faces = klotzSeiten(text).filter((f) => cam(f.n)[2] > 0).map((f) => ({ ...f, p: ecken(f).map(cam), z: cam(f.m)[2] })).sort((a, b) => b.z - a.z);
  const b = box(faces.flatMap((f) => f.p)), N = 60;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = b.x + (i / N - 0.5) * b.w, y = b.y + (j / N - 0.5) * b.h;
    const hit = faces.find(({ p }) => { let pos = 0; for (let k = 0; k < 4; k++) { const [q, r] = [p[k], p[(k + 1) % 4]]; if ((r[0] - q[0]) * (y - q[1]) - (r[1] - q[1]) * (x - q[0]) > 0) pos++; } return pos === 4 || pos === 0; });
    if (hit) n[hit.block] += b.w * b.h / N / N;
  }
  return Math.min(...n); // kleinste sichtbare Fläche eines Klotzes
}
