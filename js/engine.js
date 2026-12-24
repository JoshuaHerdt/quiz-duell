// Spielregeln. Läuft nur beim Host, alle anderen bekommen den fertigen Stand.
// Kein DOM, kein Netzwerk: dadurch komplett testbar (siehe test/).

import { judge, solution } from './judge.js';
import { ALL_VALUE, KINDS, rank } from './mitmachen.js';

export const VALUES = [100, 200, 300, 500];
export const TIMES = {
  answer: 30000,   // wer dran ist, hat 30 s zum Tippen
  buzz: 7000,      // 7 s zum Buzzern
  steal: 20000,    // nach dem Buzzern 20 s zum Tippen
  reveal: 11000,   // Auflösung, danach geht es von selbst weiter
  revealAll: 15000, // Auflösung einer Mitmach-Runde, da gibt es mehr zu sehen
  graceAll: 1500,
  opening: 6800,   // Intro-Video und erstes Board
  intro: 4200,     // Einblendung des zweiten Boards
  buzzCollect: 280, // so lange werden Buzzer gesammelt, dann zählt die Reaktionszeit
  grace: 500,      // Puffer für langsame Leitungen
  away: 12000,     // so lange wartet das Spiel auf getrennte Spieler
};
export const MAX_NAME = 14;
export const COLORS = 6;
export const MAX_PLAYERS = 6;

const shuffle = (list, rng) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Wählt 12 Kategorien: zuerst die Wünsche des Hosts (die ersten sechs kommen
// aufs erste Board), der Rest wird ausgelost. Drei davon sind Mitmach-Runden.
export const ROUND = 12;
export function pickCategories(categories, played, rng, picked = []) {
  const ids = new Set(categories.map((c) => c.id));
  const wish = [...new Set(picked)].filter((id) => ids.has(id)).slice(0, ROUND);
  // Ausgelost werden zuerst Kategorien, die am längsten nicht dran waren.
  const last = (c) => played.lastIndexOf(c.id);
  // Selbst gebaute Kategorien kommen nur dran, wenn der Host sie aussucht.
  const pool = shuffle(categories.filter((c) => !wish.includes(c.id) && !c.eigen && !c.fest), rng).sort((a, b) => last(a) - last(b)).map((c) => c.id);
  const isAll = (id) => !!categories.find((c) => c.id === id).all;
  const free = ROUND - wish.length, joint = pool.filter(isAll).slice(0, Math.min(free, Math.max(0, 3 - wish.filter(isAll).length)));
  const solo = pool.filter((id) => !isAll(id)).slice(0, free - joint.length);
  if (wish.length) return [...wish, ...shuffle([...solo, ...joint], rng)];
  const k = Math.min(joint.length, rng() < 0.5 ? 1 : 2);
  return [...shuffle([...joint.slice(0, k), ...solo.slice(0, 6 - k)], rng), ...shuffle([...joint.slice(k), ...solo.slice(6 - k)], rng)];
}

// Geklaute Fragen bringen nur die Hälfte.
export const gain = (cur, steal) => (steal ? cur.value / 2 : cur.value);

// Mitmach-Felder zählen alle gleich viel, außer sie werden nach unten hin schwerer (stufen).
// Selbst gebaute Kategorien bringen ihre eigenen Punkte mit (werte).
export const worth = (cat, row) => cat.werte?.[row] ?? (cat.all && !cat.stufen ? ALL_VALUE : VALUES[row]);

export class Game {
  constructor({ categories, now = () => Date.now(), rng = Math.random, onChange = () => {}, saved = null }) {
    this.categories = [];
    this.byId = new Map();
    this.addCategories(categories);
    // Selbst gebaute Kategorien eines gespeicherten Spiels reisen im Spielstand mit
    if (saved?.extra) this.addCategories(saved.extra);
    this.now = now;
    this.rng = rng;
    this.onChange = onChange;
    this.s = saved || {
      phase: 'lobby', size: 6, players: [], order: [], board: 0, boards: [[], []], used: [],
      turn: 0, cur: null, last: null, until: 0, qid: 0, nextId: 1, picked: [],
    };
    if (saved) {
      this.s.players.forEach((p) => { p.online = false; p.awaySince = this.now(); });
      this.replaceMissing();
      if (this.s.until) this.s.until = Math.max(this.s.until, this.now() + 5000);
    }
    this.buzzes = [];
    this.buzzCloses = 0;
  }

  changed() { this.onChange(); }
  addCategories(list) {
    for (const c of list) {
      if (this.byId.has(c.id)) this.categories = this.categories.filter((x) => x.id !== c.id);
      this.categories.push(c);
      this.byId.set(c.id, c);
    }
  }
  player(id) { return this.s.players.find((p) => p.id === id); }
  get turnPlayer() { return this.player(this.s.order[this.s.turn % Math.max(1, this.s.order.length)]); }
  // Manche Kategorien haben mehr als vier Fragen, dann wird pro Spiel ausgelost (deck).
  question(cur = this.s.cur) { return cur && this.byId.get(cur.cat).items[this.s.deck?.[cur.cat]?.[cur.row] ?? cur.row]; }

  // ---- Spieler

  join({ token, name, host = false }) {
    const s = this.s;
    const clean = String(name || '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
    let p = s.players.find((x) => x.token === token);
    if (!p && clean) p = s.players.find((x) => !x.online && !x.host && x.name.toLowerCase() === clean.toLowerCase());
    if (p) {
      p.token = token;
      p.online = true;
      p.awaySince = 0;
      this.changed();
      return { player: p };
    }
    if (!clean) return { error: 'Bitte gib einen Namen ein.' };
    if (s.phase === 'final') return { error: 'Dieses Spiel ist schon vorbei.' };
    // Mehr Leute als angekündigt? Bis 6 einfach Platz machen.
    if (s.players.length >= MAX_PLAYERS) return { error: `Der Raum ist voll. Mehr als ${MAX_PLAYERS} gehen nicht.` };
    if (s.players.length >= s.size) s.size = s.players.length + 1;
    let unique = clean;
    for (let i = 2; s.players.some((x) => x.name.toLowerCase() === unique.toLowerCase()); i++) unique = `${clean.slice(0, MAX_NAME - 2)} ${i}`;
    const taken = new Set(s.players.map((x) => x.color));
    const color = [...Array(COLORS).keys()].find((c) => !taken.has(c)) ?? 0;
    p = { id: `p${s.nextId++}`, token, name: unique, color, score: 0, host, online: true, awaySince: 0, right: 0, wrong: 0, steals: 0 };
    s.players.push(p);
    if (s.phase !== 'lobby') s.order.push(p.id);
    this.changed();
    return { player: p };
  }

  setOnline(id, online) {
    const p = this.player(id);
    if (!p || p.online === online) return;
    p.online = online;
    p.awaySince = online ? 0 : this.now();
    if (!online && this.s.phase === 'lobby' && !p.host) this.s.players = this.s.players.filter((x) => x !== p);
    this.changed();
  }

  // Absichtlich gegangen: niemand muss warten, die Punkte bleiben für die Rückkehr.
  leave(id) {
    const s = this.s, p = this.player(id);
    if (!p || p.host) return;
    this.setOnline(id, false);
    p.awaySince = this.now() - TIMES.away;
    if (s.phase === 'answer' && s.cur.who === id) this.settle('', false);
  }

  // ---- Ablauf

  // Wunschkategorien für die nächste Runde
  // Gespeichertes Spiel mit einer Kategorie, die es nicht mehr gibt: eine andere rückt nach.
  replaceMissing() {
    const s = this.s, taken = new Set(s.boards.flat());
    for (const b of s.boards) b.forEach((id, i) => {
      if (this.byId.has(id)) return;
      const free = shuffle(this.categories.filter((c) => !c.all && !c.eigen && !c.fest && !taken.has(c.id)), this.rng)[0].id;
      taken.add(free);
      b[i] = free;
      for (const x of [s.cur, s.last]) if (x?.cat === id) x.cat = free;
    });
    s.picked = (s.picked || []).filter((id) => this.byId.has(id));
  }

  setPicked(list) {
    if (!['lobby', 'final'].includes(this.s.phase) || !Array.isArray(list)) return;
    this.s.picked = [...new Set(list)].filter((id) => this.byId.has(id)).slice(0, ROUND);
    this.changed();
  }

  start(played = []) {
    const s = this.s;
    if (s.phase !== 'lobby' && s.phase !== 'final') return false;
    const ids = pickCategories(this.categories, played, this.rng, s.picked);
    s.picked = [];
    s.boards = [ids.slice(0, 6), ids.slice(6, 12)];
    s.extra = ids.map((id) => this.byId.get(id)).filter((c) => c.eigen);
    s.startedAt = this.now();
    s.deck = Object.fromEntries(ids.filter((id) => this.byId.get(id).items.length > 4).map((id) => [id, this.draw(this.byId.get(id))]));
    s.players.forEach((p) => Object.assign(p, { score: 0, right: 0, wrong: 0, steals: 0 }));
    s.order = shuffle(s.players.map((p) => p.id), this.rng);
    s.turn = 0;
    s.last = null;
    this.openBoard(0);
    return true;
  }

  // Vier Fragen auslosen. Gestaffelte Kategorien: für jedes Feld eine aus ihrer Schwierigkeit.
  draw({ items, stufen }) {
    if (stufen) return VALUES.map((_, row) => row + 4 * Math.floor(this.rng() * items.length / 4));
    return shuffle([...items.keys()], this.rng).slice(0, 4);
  }

  openBoard(n) {
    Object.assign(this.s, { board: n, used: [], cur: null, phase: 'intro', until: this.now() + (n ? TIMES.intro : TIMES.opening) });
    this.changed();
  }

  value(col, row) {
    const s = this.s;
    return worth(this.byId.get(s.boards[s.board][col]), row) * (s.board + 1);
  }

  pick(pid, col, row) {
    const s = this.s;
    if (s.phase !== 'board' || this.turnPlayer?.id !== pid) return;
    if (!Number.isInteger(col) || !Number.isInteger(row) || !(s.boards[s.board][col] && VALUES[row])) return;
    const key = `${col}-${row}`;
    if (s.used.includes(key)) return;
    s.used.push(key);
    s.qid++;
    s.cur = { cat: s.boards[s.board][col], col, row, value: this.value(col, row), tries: [], who: pid, steal: false };
    const q = this.question();
    if (q.kind) {
      Object.assign(s.cur, { who: null, all: true, subs: {}, at: {}, seed: Math.floor(this.rng() * 1e6) + 1, mix: q.kind === 'reihe' ? this.mixed(q.t.length) : KINDS[q.kind].mischen ? shuffle([0, 1, 2, 3], this.rng) : null });
      s.phase = 'alle';
      s.until = this.now() + KINDS[q.kind].time;
      if (q.kind === 'bluff') {
        Object.assign(s.cur, { stage: 0, nope: {} });
        if (s.players.length === 1) return this.startVote(); // allein: gegen die Lügen vom Spiel
      }
      return this.changed();
    }
    s.phase = 'answer';
    s.until = this.now() + TIMES.answer;
    this.changed();
  }

  answer(pid, qid, text) {
    const s = this.s;
    if (s.phase !== 'answer' || qid !== s.qid || s.cur.who !== pid) return;
    const clean = String(text || '').trim().slice(0, 80);
    if (!clean) return;
    this.settle(clean, judge(this.question(), clean));
  }

  // ---- Mitmach-Runden

  mixed(n) {
    const list = [...Array(n).keys()];
    for (;;) { const m = shuffle(list, this.rng); if (m.some((x, i) => x !== i)) return m; }
  }

  submit(pid, qid, v) {
    const s = this.s;
    if (s.phase !== 'alle' || qid !== s.qid || !this.player(pid) || s.cur.subs[pid] !== undefined) return;
    const q = this.question(), clean = KINDS[q.kind].clean(v, q, s.cur);
    if (clean === null) return;
    const why = KINDS[q.kind].refuse?.(clean, q, s.cur, pid);
    if (why) {
      s.cur.nope[pid] = { n: (s.cur.nope[pid]?.n || 0) + 1, why };
      return this.changed();
    }
    s.cur.subs[pid] = clean;
    // Wie viel Zeit war schon vorbei? Zählt, wenn frühe Antworten mehr bringen.
    (s.cur.at ||= {})[pid] = KINDS[q.kind].time - (s.until - this.now());
    if (this.allIn()) this.settleAll(); else this.changed();
  }

  startVote() {
    const s = this.s, c = s.cur;
    Object.assign(c, { stage: 1, lies: c.subs, subs: {}, nope: {} });
    c.opts = shuffle(KINDS.bluff.options(c.lies, this.question()), this.rng);
    s.until = this.now() + KINDS.bluff.vote;
    this.changed();
  }

  allIn() {
    // Kurz getrennte Geräte (Neuladen, Funkloch) bekommen fünf Sekunden Zeit.
    const here = this.s.players.filter((p) => p.online || this.now() - p.awaySince < 5000);
    return here.length > 0 && here.every((p) => this.s.cur.subs[p.id] !== undefined);
  }

  // strict = Zeit um: wer nichts abgegeben hat, zählt als Letzter.
  settleAll(strict = true) {
    const s = this.s, c = s.cur, q = this.question(), k = KINDS[q.kind];
    if (q.kind === 'bluff' && !c.stage) return this.startVote();
    if (k.table) {
      const all = s.players.map((p) => ({ who: p.id, v: c.subs[p.id] ?? null, here: strict && p.online })).filter((e) => e.v !== null || e.here || c.lies?.[e.who]);
      c.tries = k.table(all, q, c.value, c).map((t) => ({ ...t, steal: false, ok: t.delta > 0 }));
      return this.payOut();
    }
    const list = s.players.filter((p) => c.subs[p.id] !== undefined || (strict && p.online))
      .map((p) => ({ who: p.id, gap: c.subs[p.id] === undefined ? null : k.gap(c.subs[p.id], q, c.mix) }));
    c.tries = rank(list, c.value, k.good(q)).map((e) => ({
      ...e, v: c.subs[e.who] ?? null, steal: false,
      text: e.gap === null ? '' : k.show(c.subs[e.who], q), off: e.gap === null ? 'keine Antwort' : k.off(e.gap, q),
    }));
    this.payOut();
  }

  payOut() {
    for (const t of this.s.cur.tries) {
      const p = this.player(t.who);
      p.score += t.delta;
      if (t.delta > 0) p.right++; else if (t.delta < 0) p.wrong++;
    }
    this.reveal();
  }

  settle(text, ok) {
    const s = this.s, c = s.cur, p = this.player(c.who);
    // Keine Antwort zählt wie eine falsche.
    const delta = ok ? gain(c, c.steal) : -c.value / 2;
    c.tries.push({ who: c.who, text, ok, delta, steal: c.steal });
    if (p) {
      p.score += delta;
      if (ok) { p.right++; if (c.steal) p.steals++; } else p.wrong++;
    }
    if (ok) this.reveal(); else this.openBuzzer();
  }

  canBuzz(pid) {
    const s = this.s;
    return s.phase === 'buzz' && !!this.player(pid)?.online && !s.cur.tries.some((t) => t.who === pid);
  }

  openBuzzer() {
    const s = this.s;
    s.cur.who = null;
    const free = s.players.filter((p) => p.online && !s.cur.tries.some((t) => t.who === p.id));
    if (!free.length) return this.reveal();
    this.buzzes = [];
    this.buzzCloses = 0;
    s.phase = 'buzz';
    s.until = this.now() + TIMES.buzz;
    s.cur.round = (s.cur.round || 0) + 1;
    this.changed();
  }

  // ms = Reaktionszeit, auf dem Gerät des Spielers gemessen. So gewinnt der
  // schnellste Finger und nicht das schnellste WLAN.
  buzz(pid, qid, round, ms) {
    const s = this.s;
    if (qid !== s.qid || round !== s.cur?.round || !this.canBuzz(pid) || this.buzzes.some((b) => b.pid === pid)) return;
    const now = this.now();
    const arrived = now - (s.until - TIMES.buzz);
    const claimed = Number.isFinite(ms) ? ms : arrived;
    // Mehr als 800 ms Leitungsverzögerung glauben wir niemandem.
    this.buzzes.push({ pid, ms: Math.min(Math.max(claimed, arrived - 800, 0), arrived) });
    if (!this.buzzCloses) this.buzzCloses = now + TIMES.buzzCollect;
    if (s.players.filter((p) => this.canBuzz(p.id)).length === this.buzzes.length) this.resolveBuzz();
  }

  resolveBuzz() {
    const s = this.s;
    const first = this.buzzes.sort((a, b) => a.ms - b.ms)[0];
    this.buzzes = [];
    this.buzzCloses = 0;
    s.cur.who = first.pid;
    s.cur.steal = true;
    s.phase = 'answer';
    s.until = this.now() + TIMES.steal;
    this.changed();
  }

  reveal() {
    const s = this.s;
    s.cur.who = null;
    s.phase = 'reveal';
    s.until = this.now() + (s.cur.all ? KINDS[this.question().kind].reveal || TIMES.revealAll : TIMES.reveal);
    s.last = s.cur;
    this.changed();
  }

  next() {
    const s = this.s;
    if (s.phase !== 'reveal') return;
    s.cur = null;
    this.advanceTurn();
    if (s.used.length >= 24) {
      if (s.board === 0) return this.openBoard(1);
      return this.finish();
    }
    s.phase = 'board';
    s.until = 0;
    this.changed();
  }

  advanceTurn() {
    const s = this.s, n = s.order.length;
    for (let i = 1; i <= n; i++) {
      if (this.player(s.order[(s.turn + i) % n])?.online || i === n) { s.turn = (s.turn + i) % n; return; }
    }
  }

  finish() {
    Object.assign(this.s, { phase: 'final', cur: null, until: 0 });
    this.changed();
  }

  tick() {
    const s = this.s, now = this.now();
    if (this.buzzCloses && now >= this.buzzCloses) return this.resolveBuzz();
    if (s.phase === 'board') {
      const p = this.turnPlayer;
      if (p && !p.online && now - p.awaySince > TIMES.away && s.players.some((x) => x.online)) { this.advanceTurn(); this.changed(); }
      return;
    }
    if (!s.until) return;
    if (s.phase === 'intro' && now >= s.until) { s.phase = 'board'; s.until = 0; this.changed(); }
    else if (s.phase === 'answer' && now >= s.until + TIMES.grace) this.settle('', false);
    else if (s.phase === 'alle' && (now >= s.until + TIMES.graceAll || this.allIn())) this.settleAll();
    else if (s.phase === 'buzz' && !this.buzzCloses && now >= s.until + TIMES.grace) this.reveal();
    else if (s.phase === 'reveal' && now >= s.until) this.next();
  }

  // ---- Host-Menü

  adjust(id, amount) {
    const p = this.player(id);
    if (!p || !Number.isFinite(amount)) return;
    p.score = Math.max(-99999, Math.min(99999, Math.round(p.score + amount)));
    this.changed();
  }

  setScore(id, score) {
    const p = this.player(id);
    if (p) this.adjust(id, score - p.score);
  }

  // Automatische Bewertung umdrehen, auch noch nach der Frage.
  overrule(index) {
    const s = this.s, c = s.cur || s.last, t = c?.tries[index];
    if (!t || c.all) return;
    const give = (x, delta) => { const p = this.player(x.who); if (p) p.score += delta - x.delta; x.delta = delta; };
    const count = (x, key, n) => { const p = this.player(x.who); if (p) p[key] = Math.max(0, p[key] + n); };
    if (t.ok) {
      t.ok = false;
      give(t, -c.value / 2);
      count(t, 'right', -1); count(t, 'wrong', 1);
      if (t.steal) count(t, 'steals', -1);
    } else {
      // Wer danach kam, hätte nie antworten dürfen: zurückdrehen.
      for (const x of c.tries.slice(index + 1)) {
        if (x.ok) { count(x, 'right', -1); if (x.steal) count(x, 'steals', -1); } else if (x.delta) count(x, 'wrong', -1);
        give(x, 0);
      }
      c.tries.length = index + 1;
      if (t.delta) count(t, 'wrong', -1);
      t.ok = true;
      give(t, gain(c, t.steal));
      count(t, 'right', 1);
      if (t.steal) count(t, 'steals', 1);
      if (s.cur && s.phase !== 'reveal') { this.buzzes = []; this.buzzCloses = 0; return this.reveal(); }
    }
    this.changed();
  }

  skip() {
    const s = this.s;
    if (s.phase === 'answer' || s.phase === 'buzz') { this.buzzes = []; this.buzzCloses = 0; this.reveal(); }
    else if (s.phase === 'alle') this.settleAll(false);
    else if (s.phase === 'reveal') this.next();
    else if (s.phase === 'board') { this.advanceTurn(); this.changed(); }
  }

  endBoard() {
    const s = this.s;
    if (!['board', 'reveal'].includes(s.phase)) return;
    if (s.board === 0) this.openBoard(1); else this.finish();
  }

  kick(id) {
    const s = this.s, p = this.player(id);
    if (!p || p.host) return;
    const current = this.turnPlayer?.id;
    const wasAnswering = s.phase === 'answer' && s.cur.who === id;
    if (current === id && s.order.length > 1) this.advanceTurn();
    const nextUp = this.turnPlayer?.id;
    s.players = s.players.filter((x) => x !== p);
    s.order = s.order.filter((x) => x !== id);
    s.turn = Math.max(0, s.order.indexOf(nextUp));
    if (wasAnswering) this.openBuzzer(); else this.changed();
  }

  backToLobby() {
    Object.assign(this.s, { phase: 'lobby', cur: null, last: null, until: 0, used: [], board: 0, boards: [[], []], order: [] });
    this.s.players = this.s.players.filter((p) => p.online);
    this.s.players.forEach((p) => { p.score = 0; });
    this.changed();
  }

  solved(c) {
    const q = this.question(c);
    return q.kind && KINDS[q.kind].mischen ? `${q.show} ${'ABCD'[c.mix.indexOf(0)]}` : solution(q);
  }

  // ---- Was die Geräte sehen dürfen. Die Lösung erst bei der Auflösung.

  view() {
    const s = this.s, c = s.cur, q = this.question();
    const tries = (x) => x.tries.map((t) => ({ ...t }));
    return {
      phase: s.phase, size: s.size, board: s.board, used: s.used, qid: s.qid, started: s.startedAt || 0,
      left: s.until ? Math.max(0, s.until - this.now()) : 0,
      turn: s.phase === 'lobby' ? null : this.turnPlayer?.id ?? null,
      players: s.players.map(({ token, awaySince, ...p }) => p),
      cats: s.boards[s.board].map((id) => { const k = this.byId.get(id); return { name: k.name, icon: k.icon, all: !!k.all, stufen: !!k.stufen, werte: k.werte || null, von: k.von || '' }; }),
      picked: ['lobby', 'final'].includes(s.phase) ? (s.picked || []).map((id) => this.byId.get(id).name) : [],
      cur: c && {
        col: c.col, row: c.row, value: c.value, who: c.who, steal: c.steal, round: c.round || 0, tries: tries(c),
        cat: this.byId.get(c.cat).name, q: q.q, big: q.big || '', img: q.img || '', fx: q.fx || null,
        ...(c.all ? { all: true, kind: q.kind, stage: c.stage || 0, nope: c.nope || {}, time: s.phase === 'reveal' ? KINDS[q.kind].reveal || TIMES.revealAll : c.stage ? KINDS[q.kind].vote : KINDS[q.kind].time, done: Object.keys(c.subs), p: { ...q.p, ...(q.kind === 'reihe' ? { list: c.mix.map((i) => q.t[i]) } : {}), ...(KINDS[q.kind].mischen ? { opts: c.mix.map((i) => q.p.opts[i]) } : {}), seed: c.seed, ...(c.opts ? { opts: s.phase === 'reveal' ? c.opts : c.opts.map((o) => o.text) } : {}) } } : {}),
        ...(s.phase === 'reveal' ? { solution: this.solved(c), note: q.note || '', full: q.full || '', ...(c.all ? { t: q.t, mix: c.mix } : {}) } : {}),
      },
      last: s.last && s.phase !== 'final' ? { cat: this.byId.get(s.last.cat).name, value: s.last.value, all: !!s.last.all, solution: this.solved(s.last), tries: s.last.all ? [] : tries(s.last) } : null,
    };
  }
}
