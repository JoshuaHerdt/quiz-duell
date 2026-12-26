// Eingabefelder und Auflösungsbilder der Mitmach-Runden.
// feld(c, { submit }) baut das Eingabefeld: { node, read(), stop() }, read() = null heißt: noch nichts gemacht.

import { FORMEN, KARTEN, REAKTION, TEE, fromMap, hslToRgb, toMap } from './mitmachen.js';
import { netzBild, wuerfelBild } from './raum.js';
import { normalize, readNumbers } from './judge.js';
import { play, drone, ping, calm } from './fx.js';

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
function pin(x, y, k, color, face) {
  const g = svg('g', { transform: `translate(${x} ${y}) scale(${k})`, class: `pin${color === undefined ? '' : ` c${color}`}` });
  g.append(svg('path', { d: 'M0 0C-4 -14 -15 -20 -15 -32A15 15 0 1 1 15 -32C15 -20 4 -14 0 0Z' }), svg('circle', { cx: 0, cy: -32, r: face ? 11.5 : 5.5 }));
  if (face) { const t = svg('text', { x: 0, y: -31, 'font-size': 15, 'text-anchor': 'middle', 'dominant-baseline': 'central' }); t.textContent = face; g.append(t); }
  return g;
}

// ---- Karte zum Anfassen: tippen, schieben, zoomen mit zwei Fingern, Mausrad oder Knöpfen

const geladen = new Map();
export function karteLaden(key) {
  if (!geladen.has(key)) {
    const holen = (rest) => fetch(KARTEN[key].src).then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status))))
      .catch(() => (rest ? new Promise((ok) => { setTimeout(ok, 1200); }).then(() => holen(rest - 1)) : ''));
    geladen.set(key, holen(3).then((t) => { if (!t) geladen.delete(key); return t.slice(t.indexOf('<g'), t.lastIndexOf('</svg>')); }));
  }
  return geladen.get(key);
}

const ZOOM = { welt: 16, europa: 9, de: 6 };
// male(g, k) zeichnet Pins und Linien neu, k = Karteneinheiten pro Pixel. start = [x0, y0, x1, y1] beim Öffnen.
function atlas(key, { male, tipp, griff, start }) {
  const m = KARTEN[key], node = el('div', `atlas ${key}`), s = svg('svg', { class: 'karte' }), land = svg('g'), oben = svg('g'), zeiger = new Map();
  let x = m.w / 2, y = m.h / 2, z = 1, raf = 0, flug = 0, bereit = false, moved = false, zieht = false, multi = false, von = null;
  const gitter = []; // Breiten- und Längengrade im Meer
  for (let i = -20; i <= 40; i++) gitter.push(`M${i * 50} -900V2100M-1000 ${i * 50}H2000`);
  s.append(svg('path', { class: 'gitter', d: gitter.join('') }), land, oben);
  karteLaden(key).then((t) => { land.innerHTML = t; });
  // Größe ohne Transformation: Die Fragekarte wächst beim Öffnen, das darf nicht mitgemessen werden.
  const mass = () => { const r = s.getBoundingClientRect(); return [r.left, r.top, node.clientWidth || 600, node.clientHeight || 300]; };
  const k = (zoom = z) => { const [, , w, h] = mass(); return Math.max(m.w / w, m.h / h) / zoom; };
  const halten = () => {
    const [, , W, H] = mass(), f = k(), w = W * f, h = H * f;
    const rand = start ? 70 * f : 0; // in der Auflösung etwas Luft, damit kein Pin am Rand klebt
    x = w >= m.w + 2 * rand ? m.w / 2 : clamp(x, w / 2 - rand, m.w - w / 2 + rand);
    y = h >= m.h + 2 * rand ? m.h / 2 : clamp(y, h / 2 - rand, m.h - h / 2 + rand);
    return [x - w / 2, y - h / 2, w, h];
  };
  const zeichnen = () => {
    raf = 0;
    s.setAttribute('viewBox', halten().map((v) => +v.toFixed(3)).join(' '));
    oben.replaceChildren();
    male(oben, k());
    plus.disabled = z >= ZOOM[key] - 0.01;
    minus.disabled = z <= 1.01;
    ganz.hidden = z <= 1.01;
  };
  const neu = () => { if (!raf) raf = requestAnimationFrame(zeichnen); };
  const ort = (cx, cy) => { const [l, t, w, h] = mass(), f = k(); return [x + (cx - l - w / 2) * f, y + (cy - t - h / 2) * f]; };
  // Zoomen, ohne dass der Punkt unter dem Finger wegrutscht
  const zoomen = (neuZ, cx, cy) => {
    const [px, py] = ort(cx, cy), [l, t, w, h] = mass();
    z = clamp(neuZ, 1, ZOOM[key]);
    const f = k();
    x = px - (cx - l - w / 2) * f;
    y = py - (cy - t - h / 2) * f;
    neu();
  };
  const fliegen = (tx, ty, tz) => {
    const [x0, y0, z0] = [x, y, z], t0 = performance.now(), dauer = calm.matches ? 1 : 320, ziel = clamp(tz, 1, ZOOM[key]), nr = ++flug;
    const step = () => {
      if (nr !== flug) return;
      const t = Math.min(1, (performance.now() - t0) / dauer), e = 1 - (1 - t) ** 3;
      z = z0 * (ziel / z0) ** e;
      const g = ziel === z0 ? e : (1 / z0 - 1 / z) / (1 / z0 - 1 / ziel); // gleichmäßig auf das Ziel zu
      x = x0 + (tx - x0) * g;
      y = y0 + (ty - y0) * g;
      zeichnen();
      if (t < 1) requestAnimationFrame(step);
    };
    step();
  };
  const knopf = (cls, text, label, fn) => { const b = button(cls, text, fn); b.setAttribute('aria-label', label); return b; };
  const plus = knopf('kZoom', '+', 'Näher ran', () => fliegen(...((z <= 1.01 && griff?.()) || [x, y]), z * 2)), minus = knopf('kZoom', '−', 'Weiter weg', () => fliegen(x, y, z / 2));
  const ganz = knopf('kGanz', '⤢', 'Ganze Karte zeigen', () => fliegen(m.w / 2, m.h / 2, 1)), leiste = el('div', 'kLeiste');
  leiste.append(plus, minus);
  ganz.append(el('span', '', ' Ganze Karte'));
  ganz.hidden = true;
  node.append(s, leiste, ganz);
  s.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    flug++;
    s.setPointerCapture(e.pointerId);
    zeiger.set(e.pointerId, [e.clientX, e.clientY]);
    if (zeiger.size === 1) {
      moved = multi = false;
      von = [e.clientX, e.clientY];
      const g = griff?.(), [px, py] = ort(e.clientX, e.clientY);
      // Griff = Kopf vom Pin, den kann man direkt ziehen
      zieht = !!g && Math.hypot(g[0] - px, g[1] - 24 * k() - py) < 26 * k();
    } else { multi = true; zieht = false; }
  });
  s.addEventListener('pointermove', (e) => {
    const p = zeiger.get(e.pointerId);
    if (!p) return;
    const vorher = [...zeiger.values()].map((q) => [...q]);
    const [dx, dy] = [e.clientX - p[0], e.clientY - p[1]];
    if (zeiger.size === 1) {
      if (!moved && Math.hypot(e.clientX - von[0], e.clientY - von[1]) < 8) return;
      moved = true;
      p[0] = e.clientX; p[1] = e.clientY;
      if (zieht) tipp(ort(e.clientX, e.clientY + 24), true); else { x -= dx * k(); y -= dy * k(); }
      return neu();
    }
    p[0] = e.clientX; p[1] = e.clientY;
    const nachher = [...zeiger.values()], weit = ([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, mitte = ([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const [ax, ay] = mitte(vorher), [bx, by] = mitte(nachher);
    x -= (bx - ax) * k(); y -= (by - ay) * k();
    zoomen(z * weit(nachher) / weit(vorher), bx, by);
  });
  for (const t of ['pointerup', 'pointercancel']) s.addEventListener(t, (e) => {
    if (!zeiger.delete(e.pointerId)) return;
    if (t === 'pointerup' && !zeiger.size && !moved && !multi && tipp) tipp(ort(e.clientX, e.clientY), false);
  });
  s.addEventListener('wheel', (e) => { e.preventDefault(); flug++; zoomen(z * Math.exp(-clamp(e.deltaY, -120, 120) * 0.004), e.clientX, e.clientY); }, { passive: false });
  new ResizeObserver(() => {
    if (!s.isConnected) return;
    if (!bereit && start) {
      const [x0, y0, x1, y1] = start, [, , w, h] = mass();
      // Rand für Pin-Köpfe und Knöpfe oben, Ortsname unten
      const oben = h > 220 ? 84 : 46, unten = 38, seite = w > 420 ? 60 : 50;
      z = clamp(k(1) / Math.max((x1 - x0) / Math.max(40, w - 2 * seite), (y1 - y0) / Math.max(30, h - oben - unten), 1e-6), 1, ZOOM[key] / 2);
      x = (x0 + x1) / 2; y = (y0 + y1) / 2 - ((oben - unten) / 2) * k();
    }
    bereit = true;
    zeichnen();
  }).observe(s);
  return { node, neu, fliegen, zoom: () => z, klemmen: ([a, b]) => [clamp(a, 0, m.w), clamp(b, 0, m.h)] };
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

// ---- 3D-Bilder aus js/raum.js

function raumPic({ view, html }, cls) {
  const s = svg('svg', { viewBox: view, class: cls });
  s.innerHTML = html;
  return s;
}
const wuerfel = (c, opt) => raumPic(wuerfelBild(c.p, opt), 'raumOpt');

// Auflösung in Bewegung: Das Netz faltet sich zum Würfel und dreht sich. Läuft, solange das Bild zu sehen ist.
function netzFilm(c) {
  const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), at = (ms) => netzBild(c.p, ease(clamp((ms - 500) / 2200, 0, 1)), Math.max(0, ms - 3100) / 22);
  const s = raumPic(at(calm.matches ? 3000 : 0), 'raumPic film');
  if (calm.matches) return s;
  const t0 = performance.now();
  const step = (t) => {
    if (t - t0 > 500 && !s.isConnected) return;
    const f = at(Math.max(0, t - t0));
    s.setAttribute('viewBox', f.view);
    s.innerHTML = f.html;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  return s;
}

// Werkbank mit Rezept für normale Fragen
// Werkbank wie im Spiel: 3 × 3 Feld, Pfeil, Ergebnis. Bilder von minecraft.wiki.
const mc = (name) => { const i = el('img', 'px'); i.src = `assets/mc/${normalize(name).replace(/ /g, '')}.png`; i.alt = name; i.draggable = false; return i; };
export function werkbank({ rezept, legende }) {
  const node = el('div', 'werkbank'), tisch = el('div', 'tisch'), grid = el('div', 'raster'), key = el('p', 'hint zutaten'), aus = el('span', 'ergebnis');
  for (const c of rezept.join('')) { const s = el('span'); if (legende[c]) s.append(mc(legende[c][1])); grid.append(s); }
  aus.append(el('b', '', '?'));
  tisch.append(grid, el('i', 'pfeil'), aus);
  key.replaceChildren(...Object.values(legende).map((x) => { const t = el('span', 'zutat'); t.append(mc(x[1]), x[1]); return t; }));
  node.append(tisch, key);
  return node;
}
// Kuchenrezept als Zettel: Zutaten und ein Satz, wie es geht
export function rezeptkarte({ zutaten, so }) {
  const node = el('div', 'rezeptkarte'), liste = el('ul');
  liste.append(...zutaten.map((x) => el('li', '', x)));
  node.append(liste, el('p', '', so));
  return node;
}
// In der Auflösung: das fertige Item ins Ergebnisfeld
export function werkbankFertig(node, datei) {
  const aus = node?.querySelector('.ergebnis');
  if (!aus || !datei) return;
  const i = el('img', 'px'); i.src = `assets/mc/${datei}`; i.alt = ''; i.draggable = false;
  aus.replaceChildren(i);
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

// Reaktions-Duell: 3, 2, 1, dann nach zufälliger Wartezeit Grün. Alle Geräte laufen nach derselben Uhr (left)
// und mit denselben Pausen (seed), gemessen wird aber auf dem eigenen Gerät: Langsames WLAN ist kein Nachteil.
function duell(c, { submit, left }) {
  const R = REAKTION, node = el('div', 'duell'), feld = el('button', 'ampel'), gross = el('b'), klein = el('span'), runden = el('div', 'duellRunden'), werte = [];
  feld.type = 'button';
  feld.append(gross, klein);
  node.append(feld, runden);
  const null0 = performance.now() - (c.time - left());
  let seed = c.p.seed || 1, raf = 0, stand = '', gruen = 0;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  rnd(); rnd();
  let at = R.vorlauf;
  const plan = Array.from({ length: R.runden }, () => { const start = at, los = start + 3 * R.schritt + 900 + rnd() * 2600; at = los + R.max + R.pause; return { start, los }; });
  const felder = plan.map((_, i) => { const d = el('span', '', `Runde ${i + 1}`); runden.append(d); return d; });
  const zeige = (neu, a, b) => { if (stand === neu) return false; stand = neu; feld.dataset.stand = neu.split(' ')[0]; gross.textContent = a; klein.textContent = b; return true; };
  // Zeiten überleben ein Neuladen der Seite
  const merk = `kd-finger-${c.p.seed}`, lesen = () => { try { return JSON.parse(sessionStorage.getItem(merk)) || []; } catch { return []; } };
  const eintragen = (x, leise) => {
    const i = werte.length;
    werte.push(x);
    try { sessionStorage.setItem(merk, JSON.stringify(werte)); } catch { /* privater Modus */ }
    gruen = 0;
    felder[i].textContent = x === -1 ? 'Frühstart' : x === null ? 'verpasst' : `${x} ms`;
    felder[i].className = x > 0 ? 'gut' : 'schlecht';
    if (leise) { /* schon gezeigt */ } else if (x > 0) { zeige('gut', `${x} ms`, x < 230 ? 'Blitzschnell!' : x < 300 ? 'Stark!' : x < 400 ? 'Geht noch schneller.' : 'Warst du kurz weg?'); play('catch'); }
    else { zeige('schlecht', x === -1 ? 'Zu früh!' : 'Verpasst!', `Zählt wie ${R.max} ms.`); play('crash'); }
    if (werte.length === R.runden) setTimeout(submit, 1100);
  };
  const lauf = () => {
    raf = requestAnimationFrame(lauf);
    const t = performance.now() - null0, i = werte.length, p = plan[i];
    if (!p) return;
    if (gruen) { if (performance.now() - gruen >= R.max) eintragen(null); return; }
    if (t >= p.los) { zeige(`gruen ${i}`, 'JETZT!', 'Tippen!'); gruen = performance.now(); return; }
    const n = Math.floor((t - p.start) / R.schritt);
    if (n < 0) { if (!i) zeige('bereit', 'Finger bereit', 'Gleich geht es los. Tippe erst bei Grün!'); }
    else if (n < 3) { if (zeige(`zahl ${i}${n}`, String(3 - n), `Runde ${i + 1} von ${R.runden}`)) { felder[i].className = 'dran'; play('tick'); } }
    else zeige(`warte ${i}`, 'Warte …', 'Noch nicht!');
  };
  const druck = (e) => {
    const wann = e.timeStamp > 0 ? e.timeStamp : performance.now();
    if (gruen) { const ms = Math.round(wann - gruen); eintragen(ms < R.zuFrueh ? -1 : Math.min(ms, R.max)); } else if (stand.startsWith('warte')) eintragen(-1);
  };
  feld.addEventListener('pointerdown', (e) => { if (!e.isPrimary) return; e.preventDefault(); druck(e); });
  const taste = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); druck(e); } };
  addEventListener('keydown', taste);
  // Seite neu geladen: Was schon vorbei ist, gilt als verpasst.
  for (const x of lesen().slice(0, R.runden)) eintragen(x, true);
  plan.forEach((p, i) => { if (i >= werte.length && performance.now() - null0 > p.los + 250) eintragen(null, true); });
  lauf();
  return { node, self: true, read: () => (werte.length ? [...werte, ...Array(R.runden - werte.length).fill(null)] : null), stop: () => { cancelAnimationFrame(raf); removeEventListener('keydown', taste); } };
}

function aussuchen(c) {
  const node = el('div', 'raum'), row = el('div', 'raumWahl');
  let pick = null;
  const list = c.p.opts.map((opt, i) => {
    const b = button('raumKarte', '', () => { pick = i; play('tick'); list.forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); });
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', `Möglichkeit ${'ABCD'[i]}`);
    b.append(el('i', '', 'ABCD'[i]), wuerfel(c, opt));
    row.append(b);
    return b;
  });
  node.append(raumPic(netzBild(c.p), 'raumPic'), row);
  return { node, read: () => pick };
}

const BUILD = {
  reaktion: duell,
  netz: aussuchen,

  tee(c, { submit, left }) {
    const b = textBox('Dein Teekesselchen', '', submit), node = el('div', 'tee'), liste = el('ul', 'teeTipps'), wert = b.node.lastChild;
    let n = -1;
    const draw = () => {
      const s = TEE.stufe(c.time - left());
      if (s <= n) return;
      if (n >= 0) play('join');
      while (n < s) { n++; const li = el('li', n % 2 ? 'zwei' : 'eins'); li.append(el('b', '', n % 2 ? '2' : '1'), el('span', '', c.p.tipps[n])); liste.append(li); }
      wert.textContent = `Jetzt richtig: +${TEE.wert(c.value, s)}. Falsch: −${c.value / 2}. Du hast nur einen Versuch.`;
    };
    draw();
    const timer = setInterval(draw, 150);
    node.append(liste, b.node);
    return { ...b, node, stop: () => clearInterval(timer) };
  },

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

  karte(c, { face }) {
    const key = KARTEN[c.p.map] ? c.p.map : 'welt', node = el('div', 'kartenFeld');
    let spot = null;
    const karte = atlas(key, {
      male: (g, k) => { if (spot) g.append(pin(...spot, k, c.color, face)); },
      griff: () => spot,
      tipp: (p, zieht) => {
        spot = karte.klemmen(p);
        if (zieht) return karte.neu();
        play('tick');
        hint.textContent = 'Passt nicht? Nochmal tippen oder Pin ziehen.';
        // Auf der Weltkarte ist ein Finger so groß wie Frankreich, also gleich näher ran.
        if (key === 'welt' && karte.zoom() < 2.5) karte.fliegen(...spot, 4); else karte.neu();
      },
    });
    const hint = el('p', 'hint', 'Tippen setzt den Pin, ziehen schiebt.');
    if (c.p.logo) {
      const brand = el('div', 'marke');
      brand.append(logo(c.p.logo, '#f4f5fa'), el('b', '', c.p.name));
      node.append(brand);
    }
    node.append(karte.node, hint);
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
  if (c.kind === 'netz') {
    const node = el('div', 'raum'), row = el('div', 'raumWahl');
    c.p.opts.forEach((opt, i) => {
      const d = el('div', `raumKarte${c.mix[i] === 0 ? ' echt' : ''}`), faces = el('span', 'stimmen');
      faces.append(...c.tries.filter((t) => t.v === i).map((t) => el('span', `face c${color(t.who)}`, face(t.who))));
      d.append(el('i', '', 'ABCD'[i]), wuerfel(c, opt), faces);
      row.append(d);
    });
    node.append(netzFilm(c), row);
    return node;
  }
  if (c.kind === 'tee') {
    const l = el('ul', 'teeTipps');
    [0, 2, 1, 3].forEach((i) => { const li = el('li', i % 2 ? 'zwei' : 'eins'); li.append(el('b', '', i % 2 ? '2' : '1'), el('span', '', c.p.tipps[i])); l.append(li); });
    return l;
  }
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
    const key = KARTEN[c.p.map] ? c.p.map : 'welt', pins = c.tries.filter((t) => t.v).map((t) => [toMap(key, t.v), color(t.who), face(t.who)]);
    const rand = c.kind === 'land' ? c.t.rings.map((r) => r.map(([lon, lat]) => toMap(key, [lat, lon]))) : null, ziel = rand ? null : toMap(key, c.t);
    // So öffnen, dass alle Pins und das Ziel zu sehen sind
    const all = [...(rand ? rand.flat() : [ziel]), ...pins.map((p) => p[0])], xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    return atlas(key, {
      start: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      male(g, k) {
        if (rand) g.append(svg('path', { class: 'ziel', d: rand.map((r) => `M${r.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`).join('') }));
        else {
          for (const [p] of pins) g.append(svg('path', { d: `M${p.join(' ')}L${ziel.join(' ')}`, class: 'weg', 'stroke-width': 2 * k, 'stroke-dasharray': `${6 * k} ${5 * k}` }));
        }
        for (const [p, col, f] of pins) g.append(pin(p[0], p[1], k * 0.9, col, f));
        if (ziel) {
          const t = svg('text', { class: 'ortsname', x: ziel[0], y: ziel[1] + 30 * k, 'font-size': 17 * k, 'stroke-width': 4 * k, 'text-anchor': 'middle' });
          t.textContent = c.solution;
          g.append(svg('path', { d: star(...ziel, 13 * k), class: 'stern', 'stroke-width': 2 * k }), t);
        }
      },
    }).node;
  }
  return null;
}

// Kleines Bild neben der Antwort eines Spielers
export function mini(c, t) {
  if (!t.v) return null;
  if (c.kind === 'reaktion') {
    const s = svg('svg', { viewBox: '0 0 46 46' });
    t.v.forEach((x, i) => { const h = x > 0 ? clamp(x / 600, 0.1, 1) * 38 : 38; s.append(svg('rect', { x: 4 + i * 14, y: 42 - h, width: 10, height: h, rx: 2, fill: x > 0 ? (x < 300 ? '#45e39a' : '#ffc53d') : '#ff6b6b' })); });
    return s;
  }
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
