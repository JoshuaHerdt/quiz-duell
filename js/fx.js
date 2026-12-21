// Klang, Konfetti und kleine Bewegungen. Alles im Browser erzeugt, keine Dateien.

export const calm = matchMedia('(prefers-reduced-motion: reduce)');

let ctx = null;
let master = null;
let muted = false;
// Stumm gilt nur für diesen Besuch, sonst wundert man sich beim nächsten Mal.
try { muted = sessionStorage.getItem('kd-stumm') === '1'; localStorage.removeItem('kd-mute'); } catch { /* privat */ }

export const isMuted = () => muted;
export function setMuted(m) {
  muted = m;
  try { sessionStorage.setItem('kd-stumm', m ? '1' : '0'); } catch { /* privat */ }
}

// Browser erlauben Ton erst nach einer Berührung. iOS schläft außerdem nach
// App-Wechsel, Sperrbildschirm oder Anruf ein und wacht nur bei der nächsten
// Berührung wieder auf. Darum: bei jeder Berührung wecken, Wichtiges (Melodien,
// Hörrätsel) aufheben und nachholen, sobald der Ton wieder geht.
let gestureAt = 0;
let stuckSince = 0;
let pending = null;      // { run, at }
let blockedHook = () => {};
export const onBlocked = (fn) => { blockedHook = fn; };

function makeContext() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  // iPhone: auch bei Stummschalter an der Seite spielen
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* egal */ }
  try { ctx?.close(); } catch { /* egal */ }
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.35;
  master.connect(ctx.destination);
  ctx.onstatechange = () => { if (ctx.state === 'running') { stuckSince = 0; flush(); } };
}

function flush() {
  if (!pending || !ctx || ctx.state !== 'running') return;
  const p = pending;
  pending = null;
  if (performance.now() - p.at < 25000) p.run();
}

const running = () => ctx && ctx.state === 'running';
// Direkt nach einer Berührung darf schon geplant werden, auch wenn der Kontext
// gerade erst aufwacht. Ohne Berührung würden sich Töne sonst stauen.
const ready = () => running() || (ctx && performance.now() - gestureAt < 1200);

function wake() {
  if (!ctx || running()) return;
  ctx.resume().catch(() => {});
}

export function unlock(e) {
  if (e && e.isTrusted === false) return; // nur echte Berührungen wecken den Ton
  gestureAt = performance.now();
  // Hängt der Kontext seit der letzten Berührung (bekannter iOS-Fehler), neu bauen.
  if (!ctx || ctx.state === 'closed' || (stuckSince && gestureAt - stuckSince > 600)) makeContext();
  if (!ctx) return;
  if (!running()) {
    if (!stuckSince) stuckSince = gestureAt;
    ctx.resume().then(flush).catch(() => {});
    // Stiller Mini-Ton: Ältere iPads geben den Ton erst damit frei.
    try {
      const src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, 1, 22050);
      src.connect(ctx.destination);
      src.start(0);
    } catch { /* egal */ }
  } else flush();
}

document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wake(); });

// Wichtige Töne: sofort spielen oder aufheben, bis der Ton wieder geht.
function later(run) {
  pending = { run, at: performance.now() };
  wake();
  blockedHook();
}

function tone(freq, at, len, { type = 'triangle', vol = 0.5, to = 0 } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + len + 0.02);
}

const SOUNDS = {
  pick: () => { tone(220, 0, 0.22, { type: 'sine', to: 880 }); tone(1320, 0.16, 0.12, { vol: 0.2 }); },
  tick: () => tone(1100, 0, 0.05, { type: 'square', vol: 0.12 }),
  open: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.12, { type: 'square', vol: 0.18 })),
  buzz: () => { tone(155, 0, 0.4, { type: 'sawtooth', vol: 0.5 }); tone(160, 0, 0.4, { type: 'square', vol: 0.25 }); },
  right: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3, { vol: 0.4 })),
  wrong: () => { tone(311, 0, 0.25, { type: 'sawtooth', vol: 0.25, to: 280 }); tone(233, 0.22, 0.5, { type: 'sawtooth', vol: 0.28, to: 130 }); },
  deal: () => { for (let i = 0; i < 10; i++) tone(500 + i * 70, i * 0.07, 0.05, { type: 'sine', vol: 0.16 }); },
  slam: () => { tone(95, 0, 0.5, { type: 'sine', vol: 0.9, to: 38 }); tone(1800, 0, 0.06, { type: 'square', vol: 0.08 }); },
  impact: () => { tone(70, 0, 1.1, { type: 'sine', vol: 1, to: 28 }); tone(140, 0, 0.5, { type: 'sawtooth', vol: 0.35, to: 40 }); [1400, 2100, 2800].forEach((f, i) => tone(f, i * 0.05, 0.5, { type: 'sine', vol: 0.09, to: f / 2 })); },
  catch: () => { tone(740, 0, 0.09, { vol: 0.35 }); tone(1180, 0.06, 0.14, { vol: 0.35 }); },
  crash: () => { [1900, 2600, 3300].forEach((f, i) => tone(f, i * 0.03, 0.12, { type: 'square', vol: 0.1, to: f / 3 })); tone(120, 0, 0.2, { type: 'sine', vol: 0.7, to: 50 }); },
  join: () => { tone(660, 0, 0.1, { vol: 0.3 }); tone(990, 0.09, 0.16, { vol: 0.3 }); },
  win: () => [[523, 0], [523, 0.14], [523, 0.28], [698, 0.42], [880, 0.7], [784, 0.95], [1047, 1.15]].forEach(([f, t]) => { tone(f, t, 0.36, { type: 'square', vol: 0.2 }); tone(f / 2, t, 0.36, { vol: 0.3 }); }),
};

export function play(name) {
  if (muted || !ctx) return;
  if (ready()) { wake(); return void SOUNDS[name]?.(); }
  // Nach Anruf, Sperrbildschirm oder App-Wechsel wieder aufwecken
  const asked = performance.now();
  ctx.resume().then(() => { if (performance.now() - asked < 400) SOUNDS[name]?.(); }).catch(() => {});
}

// ---- Einzelne Töne und Melodien

const WAVE = { sine: 0.55, square: 0.16, sawtooth: 0.2 };

export function ping(hz, len, type = 'sine') {
  if (muted) return;
  if (!ctx) makeContext();
  if (!ctx) return;
  if (!ready()) return later(() => ping(hz, len, type));
  wake();
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.value = hz;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(WAVE[type], t + 0.03);
  g.gain.setValueAtTime(WAVE[type], t + len - 0.08);
  g.gain.linearRampToValueAtTime(0, t + len);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + len + 0.02);
}

export function drone(hz, type = 'sine') {
  if (muted || !ctx) return { set() {}, stop() {} };
  wake();
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.value = hz;
  g.gain.setValueAtTime(0, ctx.currentTime);
  g.gain.linearRampToValueAtTime(WAVE[type], ctx.currentTime + 0.03);
  o.connect(g).connect(master);
  o.start();
  return {
    set: (f) => o.frequency.setTargetAtTime(f, ctx.currentTime, 0.015),
    stop: () => { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); o.stop(ctx.currentTime + 0.25); },
  };
}

// „C4:1 D#4:.5 R:1“ = Note:Schläge. Gibt eine Funktion zum Abbrechen zurück.
const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function melody(text, bpm) {
  if (muted) return () => {};
  if (!ctx) makeContext();
  if (!ctx) return () => {};
  if (!ready()) {
    let stop = null, off = false;
    const run = () => { if (!off) stop = melody(text, bpm); };
    later(run);
    return () => { off = true; if (pending?.run === run) pending = null; stop?.(); };
  }
  wake();
  const bus = ctx.createGain(), beat = 60 / bpm;
  bus.gain.value = 0.9;
  bus.connect(master);
  let at = ctx.currentTime + 0.05;
  for (const part of String(text).split(' ')) {
    const [, n, sharp, oct, beats] = part.match(/^([A-GR])(#?)(\d?):([\d.]+)$/) || [];
    if (!n) continue;
    const len = Number(beats) * beat;
    if (n !== 'R') {
      const f = 440 * 2 ** ((STEPS[n] + (sharp ? 1 : 0) - 9) / 12 + Number(oct) - 4);
      for (const [k, vol] of [[1, 0.5], [2, 0.16], [3, 0.06]]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = f * k;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(vol, at + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.16, len * 1.15));
        o.connect(g).connect(bus);
        o.start(at);
        o.stop(at + len * 1.2 + 0.1);
      }
    }
    at += len;
  }
  return () => { bus.gain.setTargetAtTime(0, ctx.currentTime, 0.03); setTimeout(() => bus.disconnect(), 300); };
}

export const buzzPhone = (pattern) => { try { navigator.vibrate?.(pattern); } catch { /* egal */ } };

// ---- Konfetti

const canvas = document.getElementById('fx');
const g = canvas.getContext('2d');
let bits = [];
let raf = 0;

function frame() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = innerWidth, h = innerHeight;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  bits = bits.filter((b) => b.y < h + 30 && b.life-- > 0);
  for (const b of bits) {
    b.vy += 0.22; b.vx *= 0.985; b.vy *= 0.985;
    b.x += b.vx; b.y += b.vy; b.r += b.vr;
    g.save();
    g.translate(b.x, b.y);
    g.rotate(b.r);
    g.scale(1, Math.cos(b.r * 2.3));
    g.fillStyle = b.c;
    if (b.bolt) {
      g.beginPath();
      g.moveTo(2, -9); g.lineTo(-5, 2); g.lineTo(-1, 2); g.lineTo(-2, 9); g.lineTo(5, -2); g.lineTo(1, -2);
      g.fill();
    } else g.fillRect(-b.s / 2, -b.s / 3, b.s, b.s / 1.6);
    g.restore();
  }
  raf = bits.length ? requestAnimationFrame(frame) : 0;
  if (!raf) g.clearRect(0, 0, w, h);
}

export function confetti(x, y, count = 90, colors = ['#ff6a2b', '#22b4ff', '#f4f5fa', '#a06cf5']) {
  if (calm.matches) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 11;
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 7, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, s: 7 + Math.random() * 8, c: colors[i % colors.length], bolt: i % 4 === 0, life: 240 });
  }
  if (!raf) raf = requestAnimationFrame(frame);
}

export function animate(el, frames, opts) {
  if (!el || calm.matches || !el.animate) return null;
  return el.animate(frames, { easing: 'cubic-bezier(.2,.9,.25,1.15)', fill: 'backwards', ...opts });
}

export function countTo(el, to) {
  const from = Number(el.dataset.v ?? to);
  el.dataset.v = to;
  const fmt = (n) => Math.round(n).toLocaleString('de-DE').replace('-', '−');
  cancelAnimationFrame(el.raf);
  if (from === to || calm.matches) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / 700), e = 1 - (1 - k) ** 3;
    el.textContent = fmt(from + (to - from) * e);
    if (k < 1) el.raf = requestAnimationFrame(step);
  };
  el.raf = requestAnimationFrame(step);
}

export function floater(el, delta) {
  const r = el.getBoundingClientRect(), f = document.createElement('div');
  if (!r.width) return;
  f.className = `floater ${delta > 0 ? 'plus' : 'minus'}`;
  f.textContent = `${delta > 0 ? '+' : '−'}${Math.abs(delta)}`;
  f.style.left = `${r.left + r.width / 2}px`;
  f.style.top = `${r.top}px`;
  document.body.append(f);
  setTimeout(() => f.remove(), 1700);
}
