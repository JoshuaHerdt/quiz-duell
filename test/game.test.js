import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CATEGORIES, FEST_SPIEL, HERDT_SPIEL, THEMEN } from '../js/questions.js';
import { judge, solution, readNumbers } from '../js/judge.js';
import { Game, TIMES, pickCategories } from '../js/engine.js';
import { KINDS, FORMEN, REAKTION, TEE, alike, groupUp, km, landGap, rank, shapeGap, toMap, fromMap } from '../js/mitmachen.js';
import { BILDER, DREHUNG, falten, passt } from '../js/raum.js';

const find = (id, row) => CATEGORIES.find((c) => c.id === id).items[row];

test('Fragenkatalog ist vollständig und Lösungen werden erkannt', () => {
  assert.equal(CATEGORIES.length, 131);
  for (const key of ['id', 'name']) assert.equal(new Set(CATEGORIES.map((c) => c[key])).size, 131);
  assert.equal(CATEGORIES.filter((c) => c.all).length, 23);
  for (const c of CATEGORIES) {
    assert.ok(c.stufen ? c.items.length % 4 === 0 : c.all ? c.items.length >= 4 : c.items.length === 4, c.name);
    assert.ok(c.name.length <= 26, c.name);
    assert.ok(THEMEN[c.thema], c.name);
    for (const q of c.items) {
      assert.ok(q.note && q.q);
      if (c.all) { assert.ok(KINDS[q.kind] && q.show && q.t !== undefined, q.q); continue; }
      assert.ok(judge(q, solution(q)), `Lösung nicht akzeptiert: ${q.q} → ${solution(q)}`);
      for (const a of q.a || []) assert.ok(judge(q, a), `${q.q} → ${a}`);
      for (const n of q.no || []) assert.ok(!judge(q, n), `Falsch akzeptiert: ${q.q} → ${n}`);
      for (const n of ['', '  ', '???', 'keine Ahnung', 'weiß nicht', 'asdf']) assert.ok(!judge(q, n), `${q.q} → ${n}`);
      for (const f of [q.img, q.full]) if (f) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
      assert.ok(q.note);
    }
  }
});

test('Buchstabensalat geht auf', () => {
  const sort = (x) => [...x.toUpperCase().replace(/\s/g, '')].sort().join('');
  for (const q of CATEGORIES.find((c) => c.id === 'salat').items) assert.equal(sort(q.big), sort(q.a[0]));
});

test('Keine Antwort einer Frage gilt versehentlich bei den Nachbarfragen', () => {
  for (const c of CATEGORIES.filter((x) => !x.all)) for (const q of c.items) for (const o of c.items) {
    if (o !== q && c.id !== 'nah' && solution(o) !== solution(q)) assert.ok(!judge(q, solution(o)), `${q.q} akzeptiert ${solution(o)}`);
  }
});

test('Bewertung verzeiht Tippfehler und ganze Sätze', () => {
  const yes = [['erdkunde', 1, 'ich glaube das ist Canbera'], ['erdkunde', 0, 'der rein'], ['promis', 2, 'marie curi'], ['maerchen', 3, 'hans im glük'],
    ['denken', 1, 'neun'], ['denken', 2, 'fünf Cent'], ['mathe', 0, 'sechsundfünfzig'], ['mathe', 3, '999'], ['mathe', 3, 'neunhundertneunundneunzig'],
    ['zeitreise', 2, 'kaiser wilhelm der erste'], ['zeitreise', 3, 'sechzehnhundertachtundvierzig'], ['sprichwort', 0, 'der frühe vogel fängt den wurm'], ['sprichwort', 1, 'wenn die katze weg ist tanzen die mäuse'],
    ['maerchen', 1, 'Hänsel & Gretel'], ['sport', 2, 'sechs'], ['denken', 0, 'jeder monat'], ['all', 1, 'Neil Amstrong'], ['emoji', 2, 'shuter island'], ['emoji', 3, 'der pate'], ['kohle', 3, 'el salvadore'], ['hauptstadt', 3, 'naypyidaw'], ['deutschland', 0, 'sechzehn'], ['tanz', 0, '3/4'], ['tanz', 0, 'im 3/4-Takt'], ['tanz', 0, 'dreivierteltakt']];
  for (const [c, r, t] of yes) assert.ok(judge(find(c, r), t), `sollte richtig sein: ${t}`);
  const no = [['erdkunde', 1, 'Sydney oder Canberra'], ['deutschland', 2, 'Berlin'], ['zeitreise', 2, 'Wilhelm II'], ['zeitreise', 3, '1618'], ['zocken', 2, 'Epona oder Zelda'], ['kohle', 0, 'Yuan'],
    ['erdkunde', 3, 'Kaspisches Meer'], ['mathe', 0, '65'], ['sprichwort', 0, 'vogel'], ['zocken', 3, 'Luigi'], ['labor', 1, 'Silber'], ['sport', 1, 'Tischtennis'], ['tanz', 0, '4/4 Takt'], ['tanz', 1, 'Foxtrott/Discofox']];
  for (const [c, r, t] of no) assert.ok(!judge(find(c, r), t), `sollte falsch sein: ${t}`);
  assert.deepEqual(readNumbers('1.300'), [1300]);
});

const QUIZ = CATEGORIES.filter((c) => !c.all), ALLE = CATEGORIES.filter((c) => c.all);

function setup(n, categories = QUIZ) {
  let t = 1_000_000;
  const g = new Game({ categories, now: () => t, rng: () => 0.37 });
  g.s.size = 6;
  const ps = Array.from({ length: n }, (_, i) => g.join({ token: `t${i}`, name: `S${i}`, host: i === 0 }).player);
  g.start();
  const wait = (ms) => { for (let i = 0; i < ms; i += 100) { t += 100; g.tick(); } };
  wait(TIMES.opening + 100);
  return { g, ps, wait, right: () => solution(g.question()), others: () => ps.filter((p) => p !== g.turnPlayer) };
}

test('Richtig gibt volle Punkte, falsch kostet 50 %, Klau gibt volle Punkte', () => {
  const { g, right, others, wait } = setup(3);
  assert.equal(g.s.phase, 'board');
  const a = g.turnPlayer, [b, c] = others();
  g.pick(b.id, 0, 0);
  assert.equal(g.s.phase, 'board', 'nur wer dran ist, darf wählen');
  g.pick(a.id, 0, 3);
  assert.equal(g.view().cur.solution, undefined);
  g.answer(a.id, g.s.qid, 'völliger Quatsch');
  assert.equal(a.score, -250);
  assert.equal(g.s.phase, 'buzz');
  g.buzz(a.id, g.s.qid, 1, 10);
  assert.equal(g.buzzes.length, 0, 'wer falsch lag, darf nicht nochmal');
  wait(1000);
  // c kommt später an, hat aber schneller reagiert
  g.buzz(b.id, g.s.qid, 1, 900);
  g.buzz(c.id, g.s.qid, 1, 700);
  assert.equal(g.s.cur.who, c.id);
  g.answer(c.id, g.s.qid, 'auch Quatsch');
  assert.equal(c.score, -250);
  assert.equal(g.s.phase, 'buzz');
  g.buzz(b.id, g.s.qid, 2, 300);
  g.answer(b.id, g.s.qid, right());
  assert.equal(b.score, 250, 'klauen bringt die Hälfte');
  assert.equal(g.s.phase, 'reveal');
  assert.ok(g.view().cur.solution);
  wait(TIMES.reveal + 100);
  assert.equal(g.s.phase, 'board');
  assert.notEqual(g.turnPlayer, a);
});

test('Keine Antwort kostet die Hälfte, nach 7 Sekunden ist der Buzzer zu', () => {
  const { g, others, wait } = setup(2);
  const a = g.turnPlayer, [b] = others();
  g.pick(a.id, 1, 1);
  wait(TIMES.answer + TIMES.grace + 100);
  assert.equal(a.score, -100);
  assert.equal(a.wrong, 1);
  assert.equal(g.s.phase, 'buzz');
  wait(6700);
  assert.equal(g.s.phase, 'buzz');
  wait(1000);
  assert.equal(g.s.phase, 'reveal');
  g.next();
  g.pick(b.id, 1, 2);
  wait(TIMES.answer + TIMES.grace + 100);
  assert.equal(g.s.phase, 'buzz');
  assert.equal(b.score, -150);
  g.buzz(a.id, g.s.qid, 1, 500);
  wait(TIMES.steal + TIMES.grace + 100);
  assert.equal(a.score, -250, 'buzzern und nichts sagen kostet 50 %');
});

test('Host kann Bewertungen umdrehen', () => {
  const { g, right, others } = setup(3);
  const a = g.turnPlayer, [b] = others();
  g.pick(a.id, 0, 1);
  g.answer(a.id, g.s.qid, 'Quatsch');
  g.buzz(b.id, g.s.qid, 1, 10); g.buzz(others()[1].id, g.s.qid, 1, 50);
  g.answer(b.id, g.s.qid, right());
  assert.deepEqual([a.score, b.score], [-100, 100]);
  g.overrule(0);
  assert.deepEqual([a.score, b.score], [200, 0]);
  g.overrule(0);
  assert.equal(a.score, -100);
  g.next();
  g.overrule(0);
  assert.equal(a.score, 200, 'geht auch noch nach der Frage');
  g.adjust(a.id, -50);
  assert.equal(a.score, 150);
});

for (const n of [1, 2, 5, 6]) {
  test(`Komplettes Spiel mit ${n} Spielern, zweites Board doppelt`, () => {
    const { g, right, wait } = setup(n);
    let total = 0;
    for (const board of [0, 1]) {
      assert.equal(g.s.board, board);
      for (let col = 0; col < 6; col++) for (let row = 0; row < 4; row++) {
        const p = g.turnPlayer;
        g.pick(p.id, col, row);
        assert.equal(g.s.cur.value, [100, 200, 300, 500][row] * (board + 1));
        total += g.s.cur.value;
        g.answer(p.id, g.s.qid, right());
        assert.equal(g.s.phase, 'reveal');
        g.next();
      }
      if (board === 0) wait(TIMES.intro + 100);
    }
    assert.equal(g.s.phase, 'final');
    assert.equal(total, 19800);
    assert.equal(g.s.players.reduce((x, p) => x + p.score, 0), total);
    assert.equal(new Set(g.s.boards.flat()).size, 12);
  });
}

test('Allein: falsche Antwort löst sofort auf', () => {
  const { g } = setup(1);
  g.pick(g.turnPlayer.id, 0, 0);
  g.answer(g.turnPlayer.id, g.s.qid, 'Quatsch');
  assert.equal(g.s.phase, 'reveal');
});

test('Wiederkommen behält Punkte, Raum wächst bis 6, Rauswurf hält das Spiel am Laufen', () => {
  const { g, ps, wait } = setup(3);
  ps[1].score = 700;
  g.setOnline(ps[1].id, false);
  assert.equal(g.join({ token: 'neu', name: 's1' }).player, ps[1]);
  assert.equal(ps[1].score, 700);
  g.s.size = 3;
  // Mehr Leute als angekündigt: Platz wird gemacht, aber nie mehr als 6
  assert.ok(g.join({ token: 'x', name: 'Extra' }).player);
  assert.equal(g.s.size, 4);
  g.join({ token: 'y', name: 'Extra2' });
  g.join({ token: 'z', name: 'Extra3' });
  assert.equal(g.s.players.length, 6);
  assert.ok(g.join({ token: 'w', name: 'Zuviel' }).error);
  for (const t of ['x', 'y', 'z']) g.kick(g.s.players.find((p) => p.token === t).id);
  while (g.turnPlayer.host) g.skip();
  const gone = g.turnPlayer;
  g.pick(gone.id, 0, 0);
  g.kick(gone.id);
  assert.equal(g.s.phase, 'buzz');
  wait(8000);
  g.next();
  assert.ok(g.turnPlayer);
  const p = g.turnPlayer;
  g.setOnline(p.id, false);
  wait(TIMES.away + 200);
  assert.notEqual(g.turnPlayer, p);
});

test('Gespeicherter Stand lässt sich fortsetzen und verrät keine Tokens', () => {
  const { g, ps } = setup(2);
  g.pick(g.turnPlayer.id, 0, 0);
  const again = new Game({ categories: CATEGORIES, saved: JSON.parse(JSON.stringify(g.s)) });
  assert.equal(again.s.phase, 'answer');
  assert.equal(again.join({ token: 't1', name: '' }).player.id, ps[1].id);
  assert.ok(!JSON.stringify(again.view()).includes('"token"'));
});

test('Wer das Spiel verlässt, hält niemanden auf und behält seine Punkte', () => {
  const { g, wait } = setup(3);
  const p = g.turnPlayer.host ? (g.advanceTurn(), g.turnPlayer) : g.turnPlayer;
  g.setScore(p.id, 700);
  g.leave(p.id);
  wait(100);
  assert.notEqual(g.turnPlayer.id, p.id);
  assert.equal(g.join({ token: p.token, name: p.name }).player.score, 700);
  while (g.turnPlayer.id !== p.id) g.advanceTurn();
  g.pick(p.id, 0, 0);
  assert.equal(g.s.phase, 'answer');
  g.leave(p.id);
  assert.equal(g.s.phase, 'buzz');
  assert.equal(g.player(p.id).score, 650, 'mitten in der Antwort gehen zählt als falsch');
  const host = g.s.players.find((x) => x.host);
  g.leave(host.id);
  assert.equal(host.online, true);
});

test('Klauen: richtig +50 %, falsch −50 %, auch wenn der Host umdreht und auf Board 2', () => {
  const { g, others } = setup(2);
  g.s.board = 1;
  const a = g.turnPlayer, [b] = others();
  g.pick(a.id, 0, 3);
  g.answer(a.id, g.s.qid, 'Quatsch');
  g.buzz(b.id, g.s.qid, 1, 10);
  g.answer(b.id, g.s.qid, 'auch Quatsch');
  assert.deepEqual([a.score, b.score], [-500, -500]);
  g.overrule(1);
  assert.deepEqual([a.score, b.score], [-500, 500]);
  g.overrule(1);
  assert.deepEqual([a.score, b.score], [-500, -500]);
});

test('Mitmach-Runde: Bester bekommt 300 oder 600, Schlechtester verliert die Hälfte, sonst passiert nichts', () => {
  for (const board of [0, 1]) {
    const { g, ps } = setup(4, ALLE);
    g.s.board = board;
    g.s.boards[board][0] = 'schaetzen';
    const v = 300 * (board + 1);
    for (const row of [0, 3]) assert.equal(g.value(0, row), v);
    g.pick(g.turnPlayer.id, 0, 0);
    assert.equal(g.s.phase, 'alle');
    assert.ok(!JSON.stringify(g.view()).includes('330'), 'Lösung bleibt geheim');
    [300, 331, 5000, 200].forEach((x, i) => g.submit(ps[i].id, g.s.qid, x));
    assert.equal(g.s.phase, 'reveal');
    assert.deepEqual(ps.map((p) => p.score), [0, v, -v / 2, 0]);
    assert.equal(g.view().cur.tries[0].who, ps[1].id);
  }
});

test('Mitmach-Runde: Zeit um, Gleichstand, allein, getrennt, überspringen', () => {
  const { g, ps, wait } = setup(3, ALLE);
  g.s.boards[0][0] = 'schaetzen';
  g.pick(g.turnPlayer.id, 0, 0);
  g.submit(ps[0].id, g.s.qid, 300);
  g.submit(ps[0].id, g.s.qid, 330);
  g.submit(ps[1].id, g.s.qid, 'Quatsch');
  g.submit(ps[1].id, g.s.qid, 360);
  wait(KINDS.zahl.time + TIMES.graceAll + 100);
  assert.deepEqual(ps.map((p) => p.score), [300, 300, -150], 'gleich gut: beide bekommen Punkte, keine Antwort verliert');
  g.next();
  g.pick(g.turnPlayer.id, 0, 1);
  g.submit(ps[0].id, g.s.qid, 206);
  g.submit(ps[1].id, g.s.qid, 100);
  g.leave(ps[2].id);
  wait(200);
  assert.equal(g.s.phase, 'reveal', 'wer geht, hält niemanden auf');
  assert.deepEqual(ps.map((p) => p.score), [600, 150, -150]);
  g.next();
  g.pick(g.turnPlayer.id, 0, 2);
  g.skip();
  assert.deepEqual(ps.map((p) => p.score), [600, 150, -150], 'überspringen kostet nichts');
  assert.deepEqual(rank([{ who: 1, gap: 2 }, { who: 2, gap: 2 }], 300, 0).map((x) => x.delta), [300, 300]);
  assert.deepEqual(rank([{ who: 1, gap: null }, { who: 2, gap: null }], 300, 0).map((x) => x.delta), [-150, -150]);
  assert.deepEqual([rank([{ who: 1, gap: 5 }], 300, 10)[0].delta, rank([{ who: 1, gap: 11 }], 300, 10)[0].delta], [300, -150]);
});

test('Automarken: alle im richtigen Land bekommen die Punkte', () => {
  const { g, ps } = setup(4, ALLE);
  g.s.boards[0][0] = 'autoland';
  g.pick(g.turnPlayer.id, 0, 0);
  // Stockholm, Göteborg, Oslo, Madrid
  [[59.33, 18.07], [57.71, 11.97], [59.91, 10.75], [40.4, -3.7]].forEach((x, i) => g.submit(ps[i].id, g.s.qid, x));
  assert.deepEqual(ps.map((p) => p.score), [300, 300, 0, -150]);
  const land = (row) => find('autoland', row).t.rings;
  for (const [row, spot] of [[1, [50.08, 14.43]], [2, [37.57, 126.98]], [2, [35.18, 129.07]], [3, [44.43, 26.1]]]) assert.equal(landGap(spot, land(row)), 0);
  for (const [row, spot] of [[1, [52.52, 13.4]], [2, [39.03, 125.75]], [3, [42.7, 23.32]], [0, [60.17, 24.94]]]) assert.ok(landGap(spot, land(row)) > 25);
});

test('Jede Mitmach-Frage: Lösung ist Volltreffer, Unsinn wird abgelehnt', () => {
  const perfect = { farbe: (q) => hex2hsl(q.t), reihe: (q) => q.t.map((_, i) => i), malen: (q) => [[...FORMEN[q.t], FORMEN[q.t][0]].map(([x, y]) => (q.t === 'herz' ? [50 + x * 2.4, 50 + y * 2.4] : [50 + x * 40, 50 + y * 40]))], land: (q) => ({ Schweden: [62, 15], Tschechien: [49.8, 15.5], Südkorea: [36.5, 127.9], Rumänien: [45.9, 25] }[q.show]) };
  for (const c of ALLE) for (const q of c.items) {
    if (KINDS[q.kind].table) continue;
    const k = KINDS[q.kind], v = k.clean((perfect[q.kind] || ((x) => x.t))(q), q), mix = q.kind === 'reihe' ? q.t.map((_, i) => i) : null;
    assert.ok(v !== null, q.q);
    const gap = k.gap(v, q, mix);
    assert.ok(gap <= k.good(q) / 3 + 1e-9, `${q.q}: ${gap}`);
    assert.equal(typeof k.show(v, q), 'string'); assert.equal(typeof k.off(gap, q), 'string');
    for (const bad of [undefined, null, 'x', {}, [], [NaN], NaN, Infinity]) assert.equal(k.clean(bad, q), null, `${q.q} nimmt ${bad}`);
  }
  // Schlechte Zeichnungen sind schlechter als gute
  const wobble = (f, n) => [FORMEN[f].map(([x, y], i) => [50 + x * 30 * (1 + n * Math.sin(i)), 50 + y * 30])];
  assert.ok(shapeGap(wobble('kreis', 0.05), 'kreis') < shapeGap(wobble('kreis', 0.3), 'kreis'));
  assert.ok(shapeGap(wobble('quadrat', 0), 'kreis') > shapeGap(wobble('kreis', 0.05), 'kreis'));
  const [x, y] = toMap('welt', [36.17, -115.14]);
  assert.ok(km(fromMap('welt', x, y), [36.17, -115.14]) < 1);
});

function hex2hsl(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)) * 100, l * 100];
}

test('Fragen-Pool: Wünsche kommen dran, der Rest wird ausgelost', () => {
  const wish = ['farbe', 'katze', 'rom'];
  const ids = pickCategories(CATEGORIES, [], Math.random, wish);
  assert.deepEqual(ids.slice(0, 3), wish);
  assert.equal(new Set(ids).size, 12);
  const all = QUIZ.slice(0, 12).map((c) => c.id);
  assert.deepEqual(pickCategories(CATEGORIES, [], Math.random, all), all, '12 Wünsche: nichts wird ersetzt');
  for (let i = 0; i < 40; i++) {
    const r = pickCategories(CATEGORIES, [], Math.random), n = (x) => x.filter((id) => ALLE.some((c) => c.id === id)).length;
    assert.equal(new Set(r).size, 12);
    assert.equal(n(r), 3);
    assert.ok(n(r.slice(0, 6)) >= 1 && n(r.slice(6)) >= 1, 'auf jedem Board eine Mitmach-Runde');
  }
  const { g } = setup(2, CATEGORIES);
  g.backToLobby();
  g.setPicked(['katze', 'gibtsnicht', 'katze', 'farbe']);
  assert.deepEqual(g.view().picked, ['Katzen-Content', 'Farbe bekennen']);
  g.start();
  assert.deepEqual(g.s.boards[0].slice(0, 2), ['katze', 'farbe']);
  assert.deepEqual(g.s.picked, []);
});

test('Zwei Dumme, ein Gedanke: gleiche Antworten punkten, der Einzelgänger verliert', () => {
  const t = KINDS.gedanke.table, q = { t: ['Handy|Smartphone', 'Schlüssel'] };
  const run = (...v) => { const r = t(v.map((x, i) => ({ who: i, v: x, here: true })), q, 300); return v.map((_, i) => r.find((e) => e.who === i).delta); };
  assert.deepEqual(run('Handy', 'das smartphone', 'Schlüsel', 'Schlüssel'), [300, 300, 300, 300]);
  assert.deepEqual(run('Handy', 'Handy', 'Oma'), [300, 300, -150]);
  assert.deepEqual(run('Handy', 'Handy', 'Oma', 'Opa'), [300, 300, 0, 0]);
  assert.deepEqual(run('Handy', 'Oma'), [0, 0]);
  assert.deepEqual(run('Wassermelone', 'ne Wassermelone', null), [300, 300, -150]);
  assert.deepEqual([run('Smartphone'), run('Oma')], [[300], [-150]]);
  for (const x of find2('gedanke')) for (const g of x.t) for (const w of g.split('|')) assert.equal(new Set(groupUp([{ v: w }, { v: g.split('|')[0] }], x.t)).size, 1, `${x.q} ${w}`);
});

test('Bluff: lügen, abstimmen, reinfallen', () => {
  const { g, ps, wait } = setup(4, ALLE);
  g.s.boards[0][0] = 'bluff';
  g.s.deck = {};
  g.pick(g.turnPlayer.id, 0, 0); // Nationaltier von Schottland
  const id = g.s.qid, [a, b, c, d] = ps;
  g.submit(a.id, id, 'einhorn');
  assert.equal(g.view().cur.nope[a.id].why, 'wahr');
  assert.equal(g.s.cur.subs[a.id], undefined);
  g.submit(a.id, id, 'der haggis.');
  g.submit(b.id, id, 'Der Haggis');
  g.submit(c.id, id, 'Ein nasses Schaf');
  wait(KINDS.bluff.time + TIMES.graceAll + 100);
  assert.equal(g.s.cur.stage, 1);
  const opts = g.view().cur.p.opts, at = (x) => opts.findIndex((o) => o.includes(x));
  assert.equal(opts.length, 4);
  assert.ok(opts.every((o) => typeof o === 'string') && !g.view().cur.solution);
  g.submit(a.id, id, at('aggis'));
  assert.equal(g.view().cur.nope[a.id].why, 'eigen');
  g.submit(a.id, id, at('Einhorn'));
  g.submit(b.id, id, at('Schaf'));
  g.submit(c.id, id, at('aggis'));
  g.submit(c.id, id, 99);
  wait(KINDS.bluff.vote + TIMES.graceAll + 100);
  assert.equal(g.s.phase, 'reveal');
  // a: Wahrheit +300 und c reingelegt +150. b: reingefallen −150, legt c rein +150. c: reingefallen −150, legt b rein +150. d: nicht abgestimmt
  assert.deepEqual([a, b, c, d].map((p) => p.score), [450, 0, 0, -150]);
  const again = new Game({ categories: CATEGORIES, saved: JSON.parse(JSON.stringify(g.s)) });
  assert.equal(again.view().cur.p.opts.filter((o) => o.real).length, 1);
  for (const q of find2('bluff')) {
    for (const w of q.a) assert.equal(KINDS.bluff.refuse(w, q, { stage: 0 }), 'wahr', w);
    for (const l of q.luegen) assert.equal(KINDS.bluff.refuse(l, q, { stage: 0 }), '', l);
    assert.equal(KINDS.bluff.options({}, q).length, 4, q.q);
  }
});

test('Bluff allein: direkt zur Abstimmung. Überspringen kostet nichts', () => {
  const { g, ps } = setup(1, ALLE);
  g.s.boards[0][0] = 'bluff';
  g.pick(ps[0].id, 0, 1);
  assert.equal(g.s.cur.stage, 1);
  g.skip();
  assert.equal(g.s.phase, 'reveal');
  assert.equal(ps[0].score, 0);
});

test('Ausgeloste Fragen: vier verschiedene pro Spiel', () => {
  const { g } = setup(2, CATEGORIES);
  g.backToLobby();
  g.setPicked(['bluff', 'gedanke']);
  g.start();
  for (const id of ['bluff', 'gedanke']) assert.equal(new Set(g.s.deck[id]).size, 4);
  assert.ok(alike('Das Handtuch', 'handtuch'));
});

test('Gespeichertes Spiel mit gelöschter Kategorie läuft weiter', () => {
  const { g } = setup(2, CATEGORIES);
  const s = JSON.parse(JSON.stringify(g.s));
  s.boards[0][1] = 'gibtsnichtmehr';
  s.picked = ['gibtsnichtmehr'];
  s.last = { ...(s.last || { tries: [], value: 100, row: 0 }), cat: 'gibtsnichtmehr' };
  const again = new Game({ categories: CATEGORIES, saved: s });
  assert.equal(new Set(again.s.boards.flat()).size, 12);
  assert.ok(again.view().cats.length && again.s.picked.length === 0);
});

function find2(id) { return CATEGORIES.find((c) => c.id === id).items; }

// ---- Helena´s Vorschläge

test('Helena: eigenes Thema, gestaffelte Punkte, pro Feld eine Frage aus der richtigen Stufe', () => {
  const list = CATEGORIES.filter((c) => c.thema === 'helena');
  assert.equal(THEMEN.helena, 'Helena´s Vorschläge');
  assert.deepEqual(list.map((c) => c.id), ['reaktion', 'netz', 'darts', 'teerennen']);
  assert.ok(list.every((c) => THEMEN[c.auch]));
  const stufen = list.filter((c) => c.stufen);
  const { g } = setup(2, CATEGORIES);
  g.backToLobby();
  g.setPicked(stufen.map((c) => c.id));
  g.start();
  for (let col = 0; col < 3; col++) assert.deepEqual([0, 1, 2, 3].map((r) => g.value(col, r)), [100, 200, 300, 500]);
  for (let i = 0; i < 30; i++) { g.rng = Math.random; for (const c of stufen) g.draw(c).forEach((x, row) => { assert.equal(x % 4, row); assert.ok(c.items[x]); }); }
});

test('Flächennetze: jedes wird ein Würfel und genau einer der vier passt', () => {
  assert.equal(new Set(DREHUNG.map((R) => R([1, 2, 3]).join())).size, 24);
  for (const { p } of CATEGORIES.find((c) => c.id === 'netz').items) {
    const n = falten(p.netz, 90).map((f) => f.n.map((x) => Math.round(x)).join());
    assert.equal(new Set(n).size, 6, p.netz.join('/'));
    assert.deepEqual(p.opts.map((o) => passt(p.netz, o)), [true, false, false, false], p.netz.join('/'));
    assert.equal(BILDER[p.bilder].length, 6);
  }
});

test('3D-Auswahl: gemischt, richtig bringt Punkte, falsch und nichts kosten die Hälfte', () => {
  const { g, ps, wait } = setup(3, ALLE);
  g.s.boards[0][0] = 'netz';
  g.s.deck = {};
  g.pick(g.turnPlayer.id, 0, 3);
  const c = g.s.cur, good = c.mix.indexOf(0), v = g.view().cur;
  assert.equal(v.value, 500);
  assert.deepEqual(v.p.opts[good], g.question().p.opts[0]);
  assert.ok(v.mix === undefined && v.t === undefined && v.solution === undefined);
  g.submit(ps[0].id, g.s.qid, good);
  g.submit(ps[1].id, g.s.qid, (good + 1) % 4);
  g.submit(ps[2].id, g.s.qid, 7);
  wait(KINDS.netz.time + TIMES.graceAll + 100);
  assert.deepEqual(ps.map((p) => p.score), [500, -250, -250]);
  assert.equal(g.view().cur.solution, `Würfel ${'ABCD'[good]}`);
});

test('Reaktions-Duell: Schnitt aus drei Durchgängen, Frühstart und Verschlafen zählen 1000 ms', () => {
  const k = KINDS.reaktion;
  assert.equal(k.gap([200, 250, 300]), 250);
  assert.equal(k.gap([200, -1, null]), 733);
  assert.equal(k.show([200, -1, 300]), 'Ø 500 ms, 1× Frühstart');
  for (const bad of [[1, 2], [0, 200, 200], [-5, 200, 200], ['1', 200, 200]]) assert.equal(k.clean(bad), null);
  assert.deepEqual(k.clean([50, 99999, null]), [100, 1000, null]);
  // Alle drei Durchgänge passen mit der längsten Wartezeit in die Zeit
  const R = REAKTION;
  assert.ok(R.vorlauf + R.runden * (3 * R.schritt + 3500 + R.max + R.pause) < k.time);
  for (const board of [0, 1]) {
    const { g, ps } = setup(3, ALLE);
    g.s.board = board;
    g.s.boards[board][0] = 'reaktion';
    const v = 300 * (board + 1);
    assert.deepEqual([0, 1, 2, 3].map((r) => g.value(0, r)), [v, v, v, v]);
    g.pick(g.turnPlayer.id, 0, 3);
    assert.ok(g.view().cur.p.seed > 0);
    [[300, 310, 320], [210, 220, 230], [200, -1, 200]].forEach((x, i) => g.submit(ps[i].id, g.s.qid, x));
    assert.deepEqual(ps.map((p) => p.score), [0, v, -v / 2]);
  }
});

test('Teekesselchen-Rennen: früh richtig bringt mehr, falsch kostet die Hälfte', () => {
  assert.equal(TEE.stufe(KINDS.tee.time), 3);
  const { g, ps, wait } = setup(5, ALLE);
  g.s.boards[0][0] = 'teerennen';
  g.s.deck = {};
  g.pick(g.turnPlayer.id, 0, 3); // Stollen
  g.submit(ps[0].id, g.s.qid, 'stolen');
  wait(10000);
  g.submit(ps[1].id, g.s.qid, 'Der Stollen');
  g.submit(ps[2].id, g.s.qid, 'Schuh');
  wait(19000);
  g.submit(ps[3].id, g.s.qid, 'Christstollen');
  wait(KINDS.tee.time);
  assert.deepEqual(ps.map((p) => p.score), [500, 375, -250, 125, -250]);
  for (const q of CATEGORIES.find((c) => c.id === 'teerennen').items) {
    assert.equal(q.p.tipps.length, 4);
    for (const w of q.t) { assert.ok(judge({ a: q.t }, w)); for (const x of q.p.tipps) assert.ok(!new RegExp(`\\b${w}\\b`, 'i').test(x), `${w} steht im Hinweis`); }
  }
});

test('Selbst gebaute Kategorie: eigene Punkte, nie ausgelost, reist im Spielstand mit', async () => {
  const { zuKategorie } = await import('../js/eigene.js').catch(() => ({}));
  const roh = { id: 'abc', name: 'Unsere Klasse', icon: '🏫', von: 'Toni', uid: 'x', zeit: 1, fragen: [
    { q: 'Frage eins?', a: 'Meier|Herr Meier', p: 150 }, { q: 'Frage zwei?', a: '204', p: 250 },
    { q: 'Frage drei?', a: 'Lena', p: 800 }, { q: 'Frage vier?', a: '7|sieben', p: 400 }] };
  const eigen = zuKategorie(roh);
  assert.deepEqual(eigen.werte, [150, 250, 400, 800]);
  assert.equal(eigen.items[3].a[0], 'Lena');
  for (let i = 0; i < 30; i++) assert.ok(!pickCategories([...CATEGORIES, eigen], [], Math.random).includes(eigen.id));
  const game = new Game({ categories: [...CATEGORIES, eigen], rng: () => 0.4 });
  game.join({ token: 't', name: 'Toni', host: true });
  game.s.size = 1;
  game.setPicked([eigen.id]);
  game.start();
  assert.equal(game.s.boards[0][0], eigen.id);
  assert.equal(game.value(0, 3), 800);
  const weiter = new Game({ categories: CATEGORIES, saved: JSON.parse(JSON.stringify(game.s)) });
  assert.equal(weiter.s.boards[0][0], eigen.id);
  assert.equal(weiter.view().cats[0].von, 'Toni');
});

test('Familien-Weihnacht: genau ein Spiel, vier Mitmach-Runden, nie ausgelost', () => {
  const ids = CATEGORIES.filter((c) => c.fest).map((c) => c.id), spiel = FEST_SPIEL.map((id) => CATEGORIES.find((c) => c.id === id));
  assert.equal(new Set(FEST_SPIEL).size, 12);
  assert.ok(spiel.every((c) => c && (c.thema === 'familie' || c.auch === 'familie')));
  for (const part of [spiel.slice(0, 6), spiel.slice(6)]) assert.equal(part.filter((c) => c.all).length, 2);
  for (let i = 0; i < 30; i++) assert.ok(!pickCategories(CATEGORIES, [], Math.random).some((id) => ids.includes(id)));
  assert.deepEqual(pickCategories(CATEGORIES, [], Math.random, FEST_SPIEL), FEST_SPIEL);
  for (const x of spiel[0].items) for (const g of x.t) for (const w of g.split('|')) assert.equal(new Set(groupUp([{ v: w }, { v: g.split('|')[0] }], x.t)).size, 1, `${x.q} ${w}`);
});

test('Familien Herdt Abend: zwölf spielbare Kategorien, keine davon aus der Familien-Weihnacht', () => {
  const kat = (id) => CATEGORIES.find((c) => c.id === id), ordner = CATEGORIES.filter((c) => c.dazu === 'herdt');
  assert.equal(new Set(HERDT_SPIEL).size, 12);
  assert.equal(ordner.length, 14);
  assert.ok(HERDT_SPIEL.every((id) => ordner.some((c) => c.id === id)));
  assert.ok(ordner.every((c) => !c.fest && !FEST_SPIEL.includes(c.id) && c.thema !== 'familie' && c.auch !== 'familie'));
  for (const part of [HERDT_SPIEL.slice(0, 6), HERDT_SPIEL.slice(6)]) assert.equal(part.filter((id) => kat(id).all).length, 2);
  assert.deepEqual(pickCategories(CATEGORIES, [], Math.random, HERDT_SPIEL), HERDT_SPIEL);
  for (const q of kat('gewicht').items) assert.ok(q.kind === 'zahl' && q.t > 0 && q.p.unit);
  const [biene, donau, prinz, dobos] = kat('kuchen').items;
  for (const q of [biene, donau, prinz, dobos]) for (const a of q.a) assert.ok(judge(q, a), a);
  assert.ok(judge(donau, 'Donauwele') && judge(prinz, 'prinzregenten torte'));
  assert.ok(!judge(dobos, 'Prinzregententorte') && !judge(prinz, 'Dobostorte') && !judge(donau, 'Kirschkuchen') && !judge(biene, 'Mandelkuchen'));
});
