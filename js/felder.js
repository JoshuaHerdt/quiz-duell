// Eingabefelder und Auflösungsbilder der Mitmach-Runden.
// feld(c, { submit }) baut das Eingabefeld: { node, read(), stop() }, read() = null heißt: noch nichts gemacht.

import { FORMEN, KARTEN, fromMap, hslToRgb, toMap } from './mitmachen.js';
import { normalize, readNumbers } from './judge.js';
import { play, drone, ping } from './fx.js';

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const svg = (tag, attrs = {}, ...kids) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  n.append(...kids);
  return n;
};
const button = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const css = (hsl) => `rgb(${hslToRgb(hsl).map((x) => Math.round(x * 255)).join(' ')})`;

function slider(label, min, max, step, value, onInput) {
  const i = el('input', 'slider');
  Object.assign(i, { type: 'range', min, max, step, value });
  i.setAttribute('aria-label', label);
  i.oninput = () => onInput(Number(i.value));
  return i;
}

// „1,5 Millionen“, „384.400“ oder „dreihundert“ → Zahl
export function parseNumber(text) {
  const t = String(text).toLowerCase();
  const digits = /\d/.test(t), f = !digits ? 1 : /mrd|milliard/.test(t) ? 1e9 : /mio|million/.test(t) ? 1e6 : /tsd|tausend/.test(t) ? 1e3 : 1;
  const n = readNumbers(digits ? t.replace(/[a-zäöüß]+\.?/g, ' ') : t);
  return n.length ? n[0] * f : null;
}

function numberBox(unit) {
  const node = el('div', 'zahl'), input = el('input'), hint = el('p', 'hint');
  Object.assign(input, { type: 'text', inputMode: 'decimal', maxLength: 24, autocomplete: 'off', placeholder: 'Deine Zahl', enterKeyHint: 'send' });
  input.setAttribute('aria-label', 'Deine Zahl');
  input.dataset.type = '1';
  const read = () => parseNumber(input.value);
  input.oninput = () => { const n = read(); hint.textContent = n === null ? '' : `${n.toLocaleString('de-DE')} ${unit || ''}`; };
  node.append(input, hint);
  return { node, input, read };
}

// ---- Bilder

const logo = (path, color) => svg('svg', { viewBox: '0 0 24 24', class: 'logoPic' }, svg('path', { d: path, fill: color }));

const arc = (cx, cy, r, deg) => { const a = deg * Math.PI / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
function massPic(form, v) {
  const s = svg('svg', { viewBox: '0 0 320 180', class: 'massPic' });
  if (form === 'winkel') {
    const [x, y] = arc(160, 160, 135, v), [a, b] = arc(160, 160, 46, v);
    s.append(svg('path', { d: `M206 160A46 46 0 0 0 ${a} ${b}L160 160Z`, class: 'fillK' }), svg('path', { d: `M300 160H160L${x} ${y}`, class: 'lineT' }));
  } else if (form === 'torte') {
    const p = clamp(v, 0, 99.999) * 3.6, [x, y] = arc(160, 90, 80, 90 - p);
    s.append(svg('circle', { cx: 160, cy: 90, r: 80, class: 'dough' }));
    for (const [dx, dy] of [[-40, -30], [30, -45], [45, 20], [-10, 42], [-52, 22], [4, -6]]) s.append(svg('circle', { cx: 160 + dx, cy: 90 + dy, r: 10, class: 'salami' }));
    if (v > 0) s.append(svg('path', { d: `M160 90V10A80 80 0 ${p > 180 ? 1 : 0} 1 ${x} ${y}Z`, class: 'slice' }));
  } else if (form === 'glas') {
    const top = 14, h = 152, y = top + h * (1 - v / 100), dx = (yy) => 20 * (yy - top) / h;
    s.append(svg('path', { d: `M${110 + dx(y)} ${y}H${210 - dx(y)}L190 166H130Z`, class: 'beer' }), svg('path', { d: 'M110 14L130 166H190L210 14', class: 'lineT' }));
  } else {
    const x = 20 + 280 * v / 100;
    s.append(svg('path', { d: 'M20 90H300M20 72V108M300 72V108', class: 'lineT' }), svg('path', { d: `M${x} 50V130`, class: 'mark' }));
  }
  return s;
}

const star = (x, y, r) => `M${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L')}Z`;
function pin(x, y, k, color) {
  const g = svg('g', { transform: `translate(${x} ${y}) scale(${k})`, class: `pin${color === undefined ? '' : ` c${color}`}` });
  g.append(svg('path', { d: 'M0 0C-4 -14 -15 -20 -15 -32A15 15 0 1 1 15 -32C15 -20 4 -14 0 0Z' }), svg('circle', { cx: 0, cy: -32, r: 5.5 }));
  return g;
}
function mapPic(key) {
  const m = KARTEN[key] || KARTEN.welt;
  return svg('svg', { viewBox: `0 0 ${m.w} ${m.h}`, class: `karte ${key}` }, svg('image', { href: m.src, width: m.w, height: m.h }));
}
const pathOf = (strokes) => strokes.map((s) => `M${s.map((p) => p.map((x) => +x.toFixed(2)).join(' ')).join('L')}`).join('');

// Emojis auf einem wackligen Raster. Gleiche Frage = gleiches Bild für alle.
function crowd(p) {
  let seed = p.n * 7919 + (p.n2 || 0) * 104729;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const list = [...Array(p.n).fill(p.e), ...Array(p.n2 || 0).fill(p.e2)], W = 600, H = 300;
  const cols = Math.ceil(Math.sqrt(list.length * 1.25 * W / H)), rows = Math.ceil(list.length * 1.25 / cols), cw = W / cols, ch = H / rows, size = Math.min(cw, ch) * 0.74;
  const cells = Array.from({ length: cols * rows }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'crowd' });
  list.forEach((e, i) => {
    const c = cells[i], t = svg('text', { x: (c % cols + 0.5 + (rnd() - 0.5) * 0.22) * cw, y: (Math.floor(c / cols) + 0.5 + (rnd() - 0.5) * 0.22) * ch, 'font-size': size, 'text-anchor': 'middle', 'dominant-baseline': 'central' });
    t.textContent = e;
    s.append(t);
  });
  return s;
}

const SIDE = 8;
function pixelPic(pal, grid) {
  const s = svg('svg', { viewBox: `0 0 ${SIDE} ${SIDE}`, class: 'pixelPic', 'shape-rendering': 'crispEdges' });
  grid.forEach((c, i) => s.append(svg('rect', { x: i % SIDE, y: Math.floor(i / SIDE), width: 1, height: 1, fill: pal[c] })));
  return s;
}

// Werkbank mit Rezept für normale Fragen
export function werkbank({ rezept, legende }) {
  const node = el('div', 'werkbank'), grid = el('div', 'raster'), key = el('p', 'hint');
  for (const c of rezept.join('')) grid.append(el('span', '', legende[c]?.[0] || ''));
  key.textContent = Object.values(legende).map((x) => x.join(' ')).join('   ');
  node.append(grid, key);
  return node;
}

// 3, 2, 1, dann kurz zeigen, dann weg
function peek(stage, pic, ms, after) {
  const big = el('b', 'drei', '3');
  stage.replaceChildren(big);
  const timers = [1, 2].map((i) => setTimeout(() => { big.textContent = String(3 - i); play('tick'); }, i * 700));
  timers.push(setTimeout(() => { stage.replaceChildren(pic()); play('pick'); }, 2100), setTimeout(after, 2100 + ms));
  return () => timers.forEach(clearTimeout);
}

// ---- Eingaben

// Freitext mit Hinweis darunter
function textBox(placeholder, hintText, submit) {
  const node = el('div', 'zahl text'), input = el('input');
  Object.assign(input, { type: 'text', maxLength: 60, autocomplete: 'off', placeholder, enterKeyHint: 'send', spellcheck: false });
  input.setAttribute('aria-label', placeholder);
  input.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
  node.append(input, el('p', 'hint', hintText));
  return { node, read: () => input.value.trim() || null, focus: () => input.focus({ preventScroll: true }) };
}

const BUILD = {
  gedanke: (c, { submit }) => textBox('Dein Gedanke', c.solo ? 'Punkte gibt es, wenn viele so denken würden.' : 'Punkte gibt es, wenn jemand anderes dasselbe schreibt.', submit),

  bluff(c, { submit, own }) {
    if (!c.stage) return textBox('Deine Lüge', 'Erfinde eine Antwort, auf die alle reinfallen. Gleich wird abgestimmt.', submit);
    const node = el('div', `wahl${c.p.opts.length > 4 ? ' viele' : ''}`), half = c.value / 2;
    let pick = null;
    node.append(el('p', 'hint', c.solo ? 'Was ist die Wahrheit?' : `Was ist die Wahrheit? Wer reinfällt, verliert ${half} an den Lügner.`));
    const list = c.p.opts.map((text, i) => {
      const b = button('chip', '', () => { pick = i; play('tick'); list.forEach((x, k) => x.classList.toggle('on', k === i)); });
      b.append(el('i', '', String.fromCharCode(65 + i)), el('span', '', text));
      if (own && normalize(own) === normalize(text)) { b.disabled = true; b.append(el('small', '', 'deine')); }
      node.append(b);
      return b;
    });
    return { node, read: () => pick };
  },

  zahl(c, { submit }) {
    const b = numberBox(c.p.unit);
    b.input.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    return { node: b.node, read: b.read, focus: () => b.input.focus({ preventScroll: true }) };
  },

  blitz(c, { submit }) {
    const node = el('div', 'blitz'), stage = el('div', 'bühne'), b = numberBox(c.p.unit);
    b.node.hidden = true;
    b.input.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    node.append(stage, b.node);
    const stop = peek(stage, () => crowd(c.p), c.p.ms, () => { stage.remove(); b.node.hidden = false; b.input.focus({ preventScroll: true }); });
    return { node, read: b.read, stop };
  },

  pixel(c) {
    const node = el('div', 'bauen'), stage = el('div', 'bühne quadrat'), { pal } = c.p, v = Array(SIDE * SIDE).fill(0);
    let color = 1, touched = false, down = false;
    const pad = pixelPic(pal, v), tools = el('div', 'palette');
    pad.classList.add('bauplatz');
    const paint = (e) => {
      const r = pad.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * SIDE), y = Math.floor((e.clientY - r.top) / r.height * SIDE);
      if (x < 0 || y < 0 || x >= SIDE || y >= SIDE) return;
      const i = y * SIDE + x;
      if (v[i] === color) return;
      v[i] = color;
      touched = true;
      pad.children[i].setAttribute('fill', pal[color]);
    };
    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); down = true; paint(e); });
    pad.addEventListener('pointermove', (e) => { if (down) for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) paint(x); });
    for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, () => { down = false; });
    const swatches = pal.map((hex, i) => {
      const b = button('farbe1', '', () => { color = i; mark(); });
      b.style.background = hex;
      b.setAttribute('aria-label', i ? `Farbe ${i}` : 'Hintergrund, zum Löschen');
      tools.append(b);
      return b;
    });
    const mark = () => swatches.forEach((b, i) => b.setAttribute('aria-pressed', String(i === color)));
    mark();
    node.append(stage);
    const stop = peek(stage, () => pixelPic(pal, c.p.grid), c.p.ms, () => node.replaceChildren(pad, tools));
    return { node, read: () => (touched ? [...v] : null), stop };
  },

  regler(c) {
    const node = el('div', 'regler'), out = el('output', 'jahr', '????'), { min, max } = c.p;
    let v = Math.round((min + max) / 2), touched = false;
    const set = (n) => { v = clamp(n, min, max); touched = true; range.value = v; out.textContent = String(v); };
    const range = slider('Jahr', min, max, 1, v, set);
    const row = el('div', 'reglerRow');
    const minus = button('pm', '−', () => set(v - 1)), plus = button('pm', '+', () => set(v + 1));
    minus.setAttribute('aria-label', 'Ein Jahr früher');
    plus.setAttribute('aria-label', 'Ein Jahr später');
    row.append(minus, range, plus);
    const ends = el('div', 'ends');
    ends.append(el('span', '', String(min)), el('span', '', String(max)));
    node.append(out, row, ends);
    return { node, read: () => (touched ? v : null) };
  },

  mass(c) {
    const node = el('div', 'mass'), { min, max, form } = c.p, pic = el('div', 'pic');
    let v = min, touched = false;
    const draw = () => pic.replaceChildren(massPic(form, v));
    node.append(pic, slider('Größe einstellen', min, max, 0.1, v, (n) => { v = n; touched = true; draw(); }));
    draw();
    return { node, read: () => (touched ? v : null) };
  },

  farbe(c) {
    const node = el('div', 'farbe'), pic = el('div', 'pic'), v = [180, 50, 50], rows = el('div', 'farbRegler');
    let touched = false;
    const draw = () => {
      pic.replaceChildren(logo(c.p.logo, touched ? css(v) : '#8b91a3'));
      const hue = Array.from({ length: 13 }, (_, i) => css([i * 30, 100, 50]));
      sliders[0].style.setProperty('--track', `linear-gradient(90deg, ${hue})`);
      sliders[1].style.setProperty('--track', `linear-gradient(90deg, ${css([v[0], 0, v[2]])}, ${css([v[0], 100, v[2]])})`);
      sliders[2].style.setProperty('--track', `linear-gradient(90deg, #000, ${css([v[0], v[1], 50])}, #fff)`);
    };
    const sliders = [['Farbton', 360], ['Kräftigkeit', 100], ['Helligkeit', 100]].map(([label, max], i) => {
      const s = slider(label, 0, max, 1, v[i], (n) => { v[i] = n; touched = true; draw(); });
      s.classList.add('bunt');
      const l = el('label');
      l.append(el('span', '', label), s);
      rows.append(l);
      return s;
    });
    node.append(pic, rows);
    draw();
    return { node, read: () => (touched ? [...v] : null) };
  },

  karte(c) {
    const key = KARTEN[c.p.map] ? c.p.map : 'welt', m = KARTEN[key], node = el('div', 'kartenFeld'), map = mapPic(key), zoomable = key === 'welt';
    let spot = null, zoom = 1, box = [0, 0, m.w, m.h], mark = null;
    const back = button('btn small alt', 'Ganze Karte', () => { zoom = 1; view(); });
    const hint = el('p', 'hint', zoomable ? 'Tippen zoomt ran, dann den Pin genau setzen.' : 'Tippe auf die Karte, um deinen Pin zu setzen.');
    const view = () => {
      const w = m.w / zoom, h = m.h / zoom;
      box = zoom === 1 ? [0, 0, m.w, m.h] : [clamp(spot[0] - w / 2, 0, m.w - w), clamp(spot[1] - h / 2, 0, m.h - h), w, h];
      map.setAttribute('viewBox', box.join(' '));
      back.hidden = zoom === 1;
      draw();
    };
    const draw = () => {
      mark?.remove();
      if (!spot) return;
      // Pin bleibt auf jedem Gerät gleich groß
      const k = box[2] / (map.getBoundingClientRect().width || 600) * 0.9;
      mark = pin(spot[0], spot[1], k, c.color);
      map.append(mark);
    };
    const put = (e) => {
      const r = map.getBoundingClientRect();
      spot = [clamp(box[0] + (e.clientX - r.left) / r.width * box[2], 0, m.w), clamp(box[1] + (e.clientY - r.top) / r.height * box[3], 0, m.h)];
    };
    let drag = false;
    map.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      put(e);
      if (zoomable && zoom === 1) { zoom = 4; view(); hint.textContent = 'Passt noch nicht? Tipp nochmal oder zieh den Pin.'; } else { drag = true; map.setPointerCapture(e.pointerId); draw(); }
      play('tick');
    });
    map.addEventListener('pointermove', (e) => { if (drag) { put(e); draw(); } });
    for (const t of ['pointerup', 'pointercancel']) map.addEventListener(t, () => { drag = false; });
    const foot = el('div', 'kartenFuss');
    foot.append(hint, back);
    back.hidden = true;
    if (c.p.logo) {
      const brand = el('div', 'marke');
      brand.append(logo(c.p.logo, '#f4f5fa'), el('b', '', c.p.name));
      node.append(brand);
    }
    node.append(map, foot);
    return { node, read: () => (spot ? fromMap(key, ...spot) : null) };
  },

  uhr(c, { submit }) {
    const node = el('div', 'uhr'), out = el('output', 'jahr', '0,00'), b = button('btn big start', 'Start', () => {});
    let t0 = 0, value = null, raf = 0;
    const tick = () => {
      const t = performance.now() - t0;
      if (t < 1600) out.textContent = (t / 1000).toFixed(2).replace('.', ',');
      else out.textContent = c.p.quatsch ? (Math.random() * 15).toFixed(2).replace('.', ',') : '?,??';
      raf = requestAnimationFrame(tick);
    };
    b.onclick = null;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
    b.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); press(); } });
    const press = () => {
      if (value !== null) return;
      if (!t0) { t0 = performance.now(); b.textContent = 'Stopp'; b.classList.add('läuft'); play('tick'); tick(); return; }
      value = performance.now() - t0;
      if (value < 300) { value = null; return; } // Doppeltipp
      cancelAnimationFrame(raf);
      out.textContent = '✓';
      play('pick');
      submit();
    };
    node.append(out, b, el('p', 'hint', 'Nur ein Versuch. Nach kurzer Zeit verschwindet die Anzeige.'));
    return { node, self: true, read: () => value, stop: () => cancelAnimationFrame(raf) };
  },

  reihe(c) {
    const node = el('div', 'reihe'), order = [];
    const chips = c.p.list.map((text, i) => {
      const b = button('chip', '', () => {
        const at = order.indexOf(i);
        if (at >= 0) order.splice(at); else order.push(i);
        play('tick');
        draw();
      });
      b.append(el('i'), el('span', '', text));
      node.append(b);
      return b;
    });
    const draw = () => chips.forEach((b, i) => { const at = order.indexOf(i); b.classList.toggle('on', at >= 0); b.firstChild.textContent = at >= 0 ? at + 1 : ''; });
    node.append(el('p', 'hint', 'Tippe sie in der richtigen Reihenfolge an. Nochmal tippen löscht ab da.'));
    draw();
    // Wer nicht fertig wird, bekommt den Rest in der angezeigten Reihenfolge.
    return { node, full: () => order.length === chips.length, read: () => (order.length ? [...order, ...chips.keys()].filter((x, i, a) => a.indexOf(x) === i) : null) };
  },

  ton(c) {
    const node = el('div', 'ton'), type = ['sine', 'square', 'sawtooth'].includes(c.p.wave) ? c.p.wave : 'sine', lo = Math.log(90), hi = Math.log(1800);
    let v = 0.5, touched = false, mine = null, off = 0;
    const hz = () => Math.exp(lo + v * (hi - lo));
    const hush = () => { clearTimeout(off); mine?.stop(); mine = null; };
    const sing = (ms) => { if (!mine) mine = drone(hz(), type); else mine.set(hz()); clearTimeout(off); off = setTimeout(hush, ms); };
    const row = el('div', 'row');
    row.append(button('btn alt', '▶ Original', () => { hush(); ping(c.p.hz, 1.3, type); }), button('btn alt', '▶ Dein Ton', () => { hush(); sing(1300); }));
    const s = slider('Tonhöhe', 0, 1, 0.001, v, (n) => { v = n; touched = true; sing(350); });
    const ends = el('div', 'ends');
    ends.append(el('span', '', 'tief'), el('span', '', 'hoch'));
    node.append(row, s, ends);
    const first = setTimeout(() => ping(c.p.hz, 1.3, type), 900);
    return { node, sound: true, read: () => (touched ? hz() : null), stop: () => { clearTimeout(first); hush(); } };
  },

  malen(c) {
    const node = el('div', 'malen'), strokes = [], path = svg('path', { class: 'strich' }), pad = svg('svg', { viewBox: '0 0 100 100', class: 'block' }, path);
    let now = null;
    const at = (e) => { const r = pad.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width * 100, 0, 100), clamp((e.clientY - r.top) / r.height * 100, 0, 100)].map((x) => +x.toFixed(1)); };
    const draw = () => path.setAttribute('d', pathOf(strokes.filter((s) => s.length > 1)));
    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); now = [at(e)]; strokes.push(now); });
    pad.addEventListener('pointermove', (e) => {
      if (!now) return;
      for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = at(x), l = now.at(-1); if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 1.5 && strokes.flat().length < 400) now.push(p); }
      draw();
    });
    for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, () => { now = null; });
    node.append(pad, button('btn small alt', 'Nochmal von vorn', () => { strokes.length = 0; draw(); }));
    return { node, read: () => { const s = strokes.filter((x) => x.length > 1); return s.length ? s : null; } };
  },
};
BUILD.land = BUILD.karte;

export function feld(c, opts) {
  return BUILD[c.kind](c, opts);
}

// ---- Auflösung

// Großes Bild mit der richtigen Lösung, oder null
export function loesung(c, color, names, face) {
  if (c.kind === 'farbe') return logo(c.p.logo, c.t);
  if (c.kind === 'mass') return massPic(c.p.form, c.t);
  if (c.kind === 'blitz') return crowd(c.p);
  if (c.kind === 'pixel') return pixelPic(c.p.pal, c.t);
  if (c.kind === 'bluff') {
    const l = el('ul', 'lügen'), half = [...c.p.opts].map((o, i) => ({ ...o, i })).sort((a, b) => a.real - b.real);
    half.forEach((o, k) => {
      const li = el('li', o.real ? 'echt' : ''), votes = c.tries.filter((t) => t.v === o.i);
      const who = el('div');
      who.append(el('b', '', o.text), el('small', '', o.real ? 'Die Wahrheit' : o.by.length ? `Lüge von ${o.by.map(names).join(' & ')}` : 'Lüge vom Spiel'));
      const faces = el('span', 'stimmen');
      faces.append(...votes.map((t) => el('span', `face c${color(t.who)}`, face(t.who))));
      li.append(who, faces);
      li.style.animationDelay = `${0.2 + k * 0.45}s`;
      l.append(li);
    });
    return l;
  }
  if (c.kind === 'reihe') {
    const l = el('ol', 'reiheLösung');
    l.append(...c.t.map((x) => el('li', '', x)));
    return l;
  }
  if (c.kind === 'karte' || c.kind === 'land') {
    const key = KARTEN[c.p.map] ? c.p.map : 'welt', map = mapPic(key), pins = c.tries.filter((t) => t.v).map((t) => [toMap(key, t.v), color(t.who)]);
    if (c.kind === 'land') map.append(svg('path', { class: 'ziel', d: c.t.rings.map((r) => `M${r.map(([lon, lat]) => toMap(key, [lat, lon]).map((x) => x.toFixed(1)).join(' ')).join('L')}Z`).join('') }));
    // So weit ranzoomen, dass alle Pins und das Ziel zu sehen sind
    const m = KARTEN[key], goal = c.kind === 'land' ? c.t.rings.flat().map(([lon, lat]) => toMap(key, [lat, lon])) : [toMap(key, c.t)];
    const all = [...goal, ...pins.map((p) => p[0])], xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const w = clamp(Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * m.w / m.h) * 1.5, m.w / 4, m.w), h = w * m.h / m.w;
    map.setAttribute('viewBox', [clamp((Math.max(...xs) + Math.min(...xs) - w) / 2, 0, m.w - w), clamp((Math.max(...ys) + Math.min(...ys) - h) / 2 - h * 0.06, 0, m.h - h), w, h].join(' '));
    const k = Math.max(w / 560, h / 270);
    if (c.kind === 'karte') {
      const [x, y] = toMap(key, c.t);
      for (const [p] of pins) map.append(svg('path', { d: `M${p[0]} ${p[1]}L${x} ${y}`, class: 'weg', 'stroke-width': 2 * k, 'stroke-dasharray': `${6 * k} ${5 * k}` }));
      map.append(svg('path', { d: star(x, y, 13 * k), class: 'stern', 'stroke-width': 2 * k }));
    }
    for (const [p, col] of pins) map.append(pin(p[0], p[1], k * 0.8, col));
    return map;
  }
  return null;
}

// Kleines Bild neben der Antwort eines Spielers
export function mini(c, t) {
  if (!t.v) return null;
  if (c.kind === 'farbe') return logo(c.p.logo, css(t.v));
  if (c.kind === 'mass') return massPic(c.p.form, t.v);
  if (c.kind === 'pixel') return pixelPic(c.p.pal, t.v);
  if (c.kind === 'malen') {
    const pts = t.v.flat(), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2;
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), f = FORMEN[c.p.shape], fw = Math.max(...f.map((p) => p[0])) - Math.min(...f.map((p) => p[0])), fh = Math.max(...f.map((p) => p[1])) - Math.min(...f.map((p) => p[1]));
    const mx = (Math.max(...f.map((p) => p[0])) + Math.min(...f.map((p) => p[0]))) / 2, my = (Math.max(...f.map((p) => p[1])) + Math.min(...f.map((p) => p[1]))) / 2, k = Math.sqrt(w * h / (fw * fh)), r = Math.max(w, h) / 2 + 8;
    return svg('svg', { viewBox: `${x - r} ${y - r} ${2 * r} ${2 * r}`, class: 'miniMal' },
      svg('path', { class: 'soll', d: `${pathOf([f.map((p) => [x + (p[0] - mx) * k, y + (p[1] - my) * k])])}Z` }), svg('path', { class: 'strich', d: pathOf(t.v) }));
  }
  return null;
}
