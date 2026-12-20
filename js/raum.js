// 3D ohne Bibliothek: Würfel aus Flächennetzen falten.
// Die Rechnung läuft auch in Node (Tests), gezeichnet wird als SVG.
// Achsen: x nach rechts, y nach hinten, z nach oben.

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mul = (a, k) => a.map((x) => x * k);
const rad = (x) => x * Math.PI / 180;

// ---- Kamera: yaw dreht um die Hochachse, pitch hebt sie an (90 = von oben)

const SCHRAEG = { yaw: -36, pitch: 30 };
const OBEN = { yaw: 0, pitch: 90 };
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

// ---- Zeichnen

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
  const flat = box(falten(p.netz, 0).flatMap(ecken).map(camera(OBEN))), b = box(faces.flatMap(ecken).map(cam));
  const html = faces.map((f) => [cam(mitte(f))[2], flaeche(cam, f, SEITE[f.i], bilder[f.i], t < 0.999)]).sort((x, y) => x[0] - y[0]).map((x) => x[1]).join('');
  const k = (a, z) => a + (z - a) * t;
  return { view: rahmen(b, k(flat.w, 2.6), k(flat.h, 1.9)), html };
}
export function wuerfelBild(p, opt) {
  const cam = camera(SCHRAEG), faces = gedreht(p.netz, opt.r), of = (i) => (opt.tausch ? opt.tausch[i] : i);
  return { view: rahmen(box(faces.flatMap(ecken).map(cam))), html: faces.map((f) => flaeche(cam, f, SEITE[of(f.i)], BILDER[p.bilder][of(f.i)])).join('') };
}
