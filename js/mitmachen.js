// Mitmach-Runden: Alle antworten gleichzeitig. Wer am nächsten dran ist, bekommt
// die Punkte, wer am weitesten weg ist, verliert die Hälfte. Hier steht nur die
// Wertung (läuft beim Host), die Eingabefelder baut js/felder.js.

import { judge, normalize } from './judge.js';

export const ALL_VALUE = 300;

export const KARTEN = {
  welt: { src: 'assets/karten/welt.svg', w: 1000, h: 381, lon: [-170, 190], lat: [-57, 80] },
  europa: { src: 'assets/karten/europa.svg', w: 1000, h: 881, lon: [-25, 45], lat: [34, 71] },
  de: { src: 'assets/karten/de.svg', w: 1000, h: 1138, lon: [4.5, 16.5], lat: [46.8, 55.4] },
};
export const toMap = (k, [lat, lon]) => {
  const m = KARTEN[k];
  return [(lon - m.lon[0]) / (m.lon[1] - m.lon[0]) * m.w, (m.lat[1] - lat) / (m.lat[1] - m.lat[0]) * m.h];
};
export const fromMap = (k, x, y) => {
  const m = KARTEN[k];
  return [m.lat[1] - y / m.h * (m.lat[1] - m.lat[0]), m.lon[0] + x / m.w * (m.lon[1] - m.lon[0])];
};

const de = (n, d = 0) => n.toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: d });
const num = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null);
const rad = (x) => x * Math.PI / 180;

export function km([a, b], [c, d]) {
  const h = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Abstand zu einem Land in km. Drin ist 0, kurz vor der Küste auch noch.
const COAST = 25;
export function landGap([lat, lon], rings) {
  const k = Math.cos(rad(lat));
  let inside = false, min = Infinity;
  for (const r of rings) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [x1, y1] = r[i], [x2, y2] = r[j];
      if ((y1 > lat) !== (y2 > lat) && lon < (x2 - x1) * (lat - y1) / (y2 - y1) + x1) inside = !inside;
      // nächster Punkt auf der Grenzlinie
      const ax = (x1 - lon) * k, ay = y1 - lat, dx = (x2 - x1) * k, dy = y2 - y1;
      const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
      const bx = lon + (ax + t * dx) / k, by = lat + ay + t * dy;
      min = Math.min(min, km([lat, lon], [by, bx]));
    }
  }
  return inside || min < COAST ? 0 : min;
}

// ---- Farbe: Abstand so messen, wie das Auge ihn sieht (OKLab)

export function hslToRgb([h, s, l]) {
  const a = s / 100 * Math.min(l / 100, 1 - l / 100);
  return [0, 8, 4].map((n) => { const k = (n + h / 30) % 12; return l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); });
}
export const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
function oklab(rgb) {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
export const colorGap = (a, b) => { const x = oklab(a), y = oklab(b); return Math.hypot(...x.map((v, i) => v - y[i])); };

// ---- Zeichnen: Vorlage und Strich auf gleiche Größe bringen, dann Abstände messen

const steps = (n, f) => Array.from({ length: n }, (_, i) => f(i / n));
const poly = (pts) => pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length]; return steps(16, (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); });
export const FORMEN = {
  kreis: steps(96, (t) => [Math.cos(t * 2 * Math.PI), Math.sin(t * 2 * Math.PI)]),
  quadrat: poly([[-1, -1], [1, -1], [1, 1], [-1, 1]]),
  stern: poly(steps(10, (t) => { const r = Math.round(t * 10) % 2 ? 0.42 : 1, a = t * 2 * Math.PI - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; })),
  baum: poly([[0, -1], [0.45, -0.45], [0.22, -0.45], [0.65, 0.1], [0.35, 0.1], [0.85, 0.7], [0.15, 0.7], [0.15, 1], [-0.15, 1], [-0.15, 0.7], [-0.85, 0.7], [-0.35, 0.1], [-0.65, 0.1], [-0.22, -0.45], [-0.45, -0.45]]),
  // kleine Kugel, dann große: beide starten am Hals
  schneemann: [...steps(48, (t) => { const a = Math.PI / 2 + t * 2 * Math.PI; return [0.38 * Math.cos(a), -0.62 + 0.38 * Math.sin(a)]; }), ...steps(80, (t) => { const a = -Math.PI / 2 + t * 2 * Math.PI; return [0.62 * Math.cos(a), 0.38 + 0.62 * Math.sin(a)]; })],
  // alle acht Striche, ohne abzusetzen
  haus: poly([[-0.65, 1], [-0.65, -0.3], [0, -1], [0.65, -0.3], [-0.65, -0.3], [0.65, 1], [0.65, -0.3], [-0.65, 1], [0.65, 1]]),
  zimtstern: poly(steps(12, (t) => { const r = Math.round(t * 12) % 2 ? 0.55 : 1, a = t * 2 * Math.PI - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; })),
  herz: steps(96, (t) => { const a = t * 2 * Math.PI; return [16 * Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; }),
};
function even(strokes) {
  // gleichmäßig verteilte Punkte, egal wie schnell gemalt wurde
  const out = [];
  for (const s of strokes) for (let i = 1; i < s.length; i++) {
    const [a, b] = [s[i - 1], s[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5));
    for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  return out;
}
function fitBox(pts, free) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = Math.max(x1 - x0, 1e-6), h = Math.max(y1 - y0, 1e-6), m = Math.sqrt(w * h);
  return pts.map(([x, y]) => [(x - (x0 + x1) / 2) / (free ? w : m), (y - (y0 + y1) / 2) / (free ? h : m)]);
}
export function shapeGap(strokes, shape) {
  const raw = even(strokes);
  if (raw.length < 12) return 1;
  const free = shape !== 'kreis' && shape !== 'quadrat';
  const a = fitBox(raw, free), b = fitBox(FORMEN[shape], free);
  const near = (p, q) => q.reduce((m, x) => Math.min(m, Math.hypot(x[0] - p[0], x[1] - p[1])), 9);
  const mean = (p, q) => p.reduce((s, x) => s + near(x, q), 0) / p.length;
  return Math.min(1, (mean(a, b) + mean(b, a)) / 2);
}

// ---- Spielarten
//   time   Zeit zum Antworten
//   clean  prüft, was vom Gerät kommt (null = keine Antwort)
//   gap    Abstand zur Lösung, kleiner ist besser
//   show   Antwort als Text, off = wie weit daneben
//   good   allein gespielt: bis zu diesem Abstand gibt es Punkte

// Abstände so runden, wie sie angezeigt werden: Was gleich aussieht, zählt gleich.
const tidy = (x, step) => Math.round(x / step) * step;
const percent = (gap, full) => `${Math.max(0, Math.round(100 - gap / full * 100))} % getroffen`;
const unit = (q, n, d = 0) => `${de(n, d)}${q.p?.unit ? ` ${q.p.unit}` : ''}`;
const plainNumber = {
  clean: (v) => num(v, -1e12, 1e12),
  gap: (v, q) => Math.abs(v - q.t),
  show: (v, q) => unit(q, v, Number.isInteger(v) ? 0 : 1),
  off: (g, q) => (g ? `${de(g, Number.isInteger(g) ? 0 : 1)} daneben` : 'Volltreffer'),
  good: (q) => Math.abs(q.t) * 0.15,
};

// ---- Freie Texte

const satz = (v) => {
  const t = typeof v === 'string' ? v.replace(/\s+/g, ' ').replace(/[\s.!,;]+$/, '').trim().slice(0, 60) : '';
  return normalize(t) ? t[0].toUpperCase() + t.slice(1) : null;
};
// Meinen zwei Texte dasselbe? Tippfehler und Artikel sind egal.
export const alike = (a, b) => normalize(a) === normalize(b) || judge({ a: [b] }, a) || judge({ a: [a] }, b);

// Teilt Antworten in Gruppen ein. Bekannte Antworten (mit Synonymen) zuerst, dann nach Ähnlichkeit.
export function groupUp(list, known) {
  const keys = [];
  return list.map(({ v }) => {
    if (v === null) return null;
    const exact = (x) => x.split('|').some((w) => normalize(w) === normalize(v)), near = (x) => judge({ a: x.split('|') }, v);
    let i = known.findIndex(exact);
    if (i < 0) i = known.findIndex(near);
    const key = i >= 0 ? `k${i}` : keys.find((k) => k.text && alike(k.text, v))?.id ?? `f${keys.length}`;
    if (!keys.some((k) => k.id === key)) keys.push({ id: key, text: i >= 0 ? '' : v });
    return key;
  });
}

// Vier Bilder zur Auswahl, gemischt wird in engine.js. mix[v] = 0 ist das richtige.
const auswahl = {
  time: 50000,
  mischen: true,
  clean: (v) => (Number.isInteger(v) && v >= 0 && v < 4 ? v : null),
  table: (list, q, value, c) => list.map((e) => {
    const ok = e.v !== null && c.mix[e.v] === 0;
    return { ...e, text: '', delta: ok ? value : e.v === null && !e.here ? 0 : -value / 2, off: e.v === null ? 'keine Antwort' : `${'ABCD'[e.v]} ${ok ? 'stimmt' : 'ist falsch'}` };
  }).sort((a, b) => b.delta - a.delta),
};

// Teekesselchen: alle 9 Sekunden kommt ein Hinweis dazu und es gibt ein Viertel weniger.
export const TEE = { takt: 9000, stufe: (ms) => Math.max(0, Math.min(3, Math.floor(ms / 9000))), wert: (value, stufe) => value * (4 - stufe) / 4 };

// Reaktions-Duell: ms pro Durchgang, -1 = Frühstart, null = verschlafen. Beides zählt wie eine ganze Sekunde.
export const REAKTION = { runden: 3, zuFrueh: 100, max: 1000, vorlauf: 2400, schritt: 700, pause: 1400 };
const reaktion = (x) => (x > 0 ? x : REAKTION.max);

export const KINDS = {
  netz: auswahl,
  reaktion: {
    time: 34000,
    clean: (v) => (Array.isArray(v) && v.length === REAKTION.runden && v.every((x) => x === null || x === -1 || (Number.isFinite(x) && x > 0)) ? v.map((x) => (x > 0 ? Math.round(num(x, REAKTION.zuFrueh, REAKTION.max)) : x)) : null),
    gap: (v) => Math.round(v.reduce((s, x) => s + reaktion(x), 0) / v.length),
    show: (v) => { const f = v.filter((x) => x === -1).length; return [`Ø ${KINDS.reaktion.gap(v)} ms`, f && `${f}× Frühstart`].filter(Boolean).join(', '); },
    off: () => '',
    good: () => 330,
  },
  // Wer früher richtig liegt, bekommt mehr. Nur ein Versuch.
  tee: {
    time: 42000,
    clean: (v) => satz(v),
    table: (list, q, value, c) => list.map((e) => {
      const ok = e.v !== null && judge({ a: q.t }, e.v), n = TEE.stufe((c.at?.[e.who] ?? 0) - 400);
      return { ...e, text: e.v ?? '', delta: ok ? TEE.wert(value, n) : e.v === null && !e.here ? 0 : -value / 2, off: e.v === null ? 'keine Antwort' : ok ? `${n + 1} ${n ? 'Hinweise' : 'Hinweis'}` : 'falsch' };
    }).sort((a, b) => b.delta - a.delta || (c.at?.[a.who] ?? 0) - (c.at?.[b.who] ?? 0)),
  },
  // Gleiche Antwort wie jemand anderes = Punkte. Allein gegen alle = Hälfte weg.
  gedanke: {
    time: 35000,
    clean: (v) => satz(v),
    table(list, q, value) {
      const keys = groupUp(list, q.t), solo = list.length === 1;
      const mates = keys.map((k) => (k === null ? 0 : solo ? (k[0] === 'k' ? 1 : 0) : keys.filter((x) => x === k).length - 1));
      const alone = mates.filter((m, i) => !m && keys[i] !== null).length;
      return list.map((e, i) => ({
        ...e, key: keys[i], mates: mates[i], text: e.v ?? '',
        delta: e.v === null ? (e.here ? -value / 2 : 0) : mates[i] ? value : solo || (alone === 1 && mates.some(Boolean)) ? -value / 2 : 0,
        off: e.v === null ? 'keine Antwort' : solo ? (mates[i] ? 'denken viele' : 'denkst nur du') : mates[i] ? '' : 'ganz allein',
      })).sort((a, b) => b.mates - a.mates || String(a.key).localeCompare(String(b.key)) || b.delta - a.delta);
    },
  },
  // Erst lügen alle, dann wird abgestimmt. Wer reinfällt, zahlt an den Lügner.
  bluff: {
    time: 60000,
    vote: 35000,
    reveal: 22000,
    clean: (v, q, c) => (c?.stage ? (Number.isInteger(v) && v >= 0 && v < c.opts.length ? v : null) : satz(v)),
    refuse: (v, q, c, pid) => (c.stage ? (c.opts[v].by.includes(pid) ? 'eigen' : '') : judge({ a: q.a }, v) ? 'wahr' : ''),
    options(lies, q) {
      const opts = [{ text: q.t, by: [], real: true }];
      for (const [pid, text] of Object.entries(lies)) {
        const twin = opts.find((o) => !o.real && alike(o.text, text));
        if (twin) twin.by.push(pid); else opts.push({ text, by: [pid], real: false });
      }
      // Mindestens vier Möglichkeiten: Den Rest lügt das Spiel dazu.
      for (const text of q.luegen) if (opts.length < 4 && !opts.some((o) => alike(o.text, text))) opts.push({ text, by: [], real: false });
      return opts;
    },
    table(list, q, value, c) {
      const fooled = (id) => list.filter((e) => e.v !== null && e.who !== id && c.opts[e.v].by.includes(id)).length;
      return list.map((e) => {
        const o = e.v === null ? null : c.opts[e.v], n = fooled(e.who);
        const own = !o ? (e.here ? -value / 2 : 0) : o.real ? value : -value / 2;
        return {
          ...e, fooled: n, text: '', delta: own + n * value / 2,
          off: [!o ? (e.here ? 'nicht abgestimmt' : '') : o.real ? 'Wahrheit erkannt' : 'reingefallen', n && `${n} reingelegt`].filter(Boolean).join(', '),
        };
      }).sort((a, b) => b.delta - a.delta);
    },
  },
  zahl: { time: 35000, ...plainNumber },
  blitz: { time: 30000, ...plainNumber },
  regler: {
    time: 30000,
    clean: (v, q) => { const n = num(v, q.p.min, q.p.max); return n === null ? null : Math.round(n); },
    gap: (v, q) => Math.abs(v - q.t),
    show: (v) => String(v),
    off: (g) => (g ? `${g} ${g === 1 ? 'Jahr' : 'Jahre'} daneben` : 'Volltreffer'),
    good: () => 5,
  },
  mass: {
    time: 25000,
    clean: (v, q) => num(v, q.p.min, q.p.max),
    gap: (v, q) => tidy(Math.abs(v - q.t), 0.1),
    show: (v, q) => `${de(v, 1)} ${q.p.unit}`,
    off: (g, q) => (g < 0.05 ? 'Volltreffer' : `${de(g, 1)} ${q.p.unit} daneben`),
    good: (q) => (q.p.max - q.p.min) * 0.03,
  },
  farbe: {
    time: 45000,
    clean: (v) => (Array.isArray(v) && v.length === 3 && v.every(Number.isFinite) ? [num(v[0], 0, 360), num(v[1], 0, 100), num(v[2], 0, 100)].map((x) => Math.round(x)) : null),
    gap: (v, q) => tidy(colorGap(hslToRgb(v), hexToRgb(q.t)), 0.006),
    show: () => '',
    off: (g) => percent(g, 0.6),
    good: () => 0.07,
  },
  karte: {
    time: 35000,
    clean: (v) => (Array.isArray(v) && v.length === 2 && v.every(Number.isFinite) ? [num(v[0], -90, 90), num(v[1], -180, 200)] : null),
    gap: (v, q) => Math.round(km(v, q.t)),
    show: () => '',
    off: (g) => `${de(Math.round(g))} km daneben`,
    good: (q) => ({ de: 80, europa: 300, welt: 800 }[q.p.map]),
  },
  // Alle im richtigen Land sind gleich gut und bekommen alle die Punkte.
  land: {
    time: 35000,
    clean: (v) => KINDS.karte.clean(v),
    gap: (v, q) => Math.round(landGap(v, q.t.rings)),
    show: () => '',
    off: (g) => (g ? `${de(Math.round(g))} km daneben` : 'Richtiges Land'),
    good: () => 0,
  },
  uhr: {
    time: 40000,
    clean: (v) => { const n = num(v, 0, 60000); return n === null ? null : Math.round(n / 10) * 10; },
    gap: (v, q) => Math.abs(v - q.t),
    show: (v) => `${de(v / 1000, 2)} s`,
    off: (g) => (g ? `${de(g / 1000, 2)} s daneben` : 'Volltreffer'),
    good: () => 500,
  },
  reihe: {
    time: 40000,
    // Antwort = Reihenfolge der angezeigten Plätze, mix = wie gemischt wurde
    clean: (v, q) => (Array.isArray(v) && v.length === q.t.length && new Set(v).size === v.length && v.every((x) => Number.isInteger(x) && x >= 0 && x < v.length) ? [...v] : null),
    gap: (v, q, mix) => { const r = v.map((i) => mix[i]); let n = 0; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (r[i] > r[j]) n++; return n; },
    show: () => '',
    off: (g) => (g ? `${g} ${g === 1 ? 'Paar' : 'Paare'} vertauscht` : 'alles richtig'),
    good: () => 1,
  },
  // Pixelbild aus dem Gedächtnis nachbauen: Es zählen die falschen Blöcke.
  pixel: {
    time: 75000,
    clean: (v, q) => (Array.isArray(v) && v.length === q.t.length && v.every((x) => Number.isInteger(x) && x >= 0 && x < q.p.pal.length) ? [...v] : null),
    gap: (v, q) => v.filter((x, i) => x !== q.t[i]).length,
    show: () => '',
    off: (g) => (g ? `${g} ${g === 1 ? 'Block' : 'Blöcke'} falsch` : 'Perfekt gebaut'),
    good: () => 6,
  },
  ton: {
    time: 40000,
    clean: (v) => num(v, 60, 2000),
    gap: (v, q) => tidy(Math.abs(1200 * Math.log2(v / q.t)), 10),
    show: (v) => `${Math.round(v)} Hz`,
    off: (g) => (g < 5 ? 'Volltreffer' : `${de(g / 100, 1)} Halbtöne daneben`),
    good: () => 80,
  },
  malen: {
    time: 35000,
    clean: (v) => {
      if (!Array.isArray(v)) return null;
      let left = 400;
      const ok = v.slice(0, 20).map((s) => (Array.isArray(s) ? s.filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && left-- > 0).map((p) => [num(p[0], 0, 100), num(p[1], 0, 100)]) : [])).filter((s) => s.length > 1);
      return ok.length ? ok : null;
    },
    gap: (v, q) => tidy(shapeGap(v, q.p.shape), 0.0025),
    show: () => '',
    off: (g) => percent(g, 0.25),
    good: () => 0.04,
  },
};

// Wer bekommt was? entries: [{ who, gap }], gap null = keine Antwort.
export function rank(entries, value, solo) {
  const gaps = entries.filter((e) => e.gap !== null).map((e) => e.gap);
  const best = Math.min(...gaps), worst = Math.max(...gaps);
  const silent = gaps.length < entries.length, same = (a, b) => Math.abs(a - b) < 1e-9;
  return entries.map((e) => {
    let delta = 0;
    if (e.gap === null) delta = -value / 2; // keine Antwort ist immer die schlechteste
    else if (entries.length === 1) delta = e.gap <= solo + 1e-9 ? value : -value / 2;
    else if (same(e.gap, best)) delta = value;
    else if (!silent && same(e.gap, worst)) delta = -value / 2;
    return { ...e, delta, ok: delta > 0 };
  }).sort((a, b) => (a.gap ?? Infinity) - (b.gap ?? Infinity));
}
