import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CATEGORIES } from '../js/questions.js';
import { judge, solution, readNumbers } from '../js/judge.js';
import { Game, TIMES } from '../js/engine.js';

const find = (id, row) => CATEGORIES.find((c) => c.id === id).items[row];

test('Fragenkatalog ist vollständig und Lösungen werden erkannt', () => {
  assert.equal(CATEGORIES.length, 25);
  assert.equal(new Set(CATEGORIES.map((c) => c.id)).size, 25);
  for (const c of CATEGORIES) {
    assert.equal(c.items.length, 4, c.name);
    assert.ok(c.name.length <= 26, c.name);
    for (const q of c.items) {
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
  for (const c of CATEGORIES) for (const q of c.items) for (const o of c.items) {
    if (o !== q && c.id !== 'nah' && solution(o) !== solution(q)) assert.ok(!judge(q, solution(o)), `${q.q} akzeptiert ${solution(o)}`);
  }
});

test('Bewertung verzeiht Tippfehler und ganze Sätze', () => {
  const yes = [['erdkunde', 1, 'ich glaube das ist Canbera'], ['erdkunde', 0, 'der rein'], ['promis', 2, 'fan gogh'], ['maerchen', 3, 'rumpelstilschen'],
    ['denken', 1, 'neun'], ['denken', 2, 'auf dem zweiten platz'], ['mathe', 0, 'sechsundfünfzig'], ['mathe', 3, '3.600 Sekunden'], ['mathe', 3, 'dreitausendsechshundert'],
    ['zeitreise', 2, 'neunzehnhundertzwölf'], ['sprichwort', 0, 'der frühe vogel fängt den wurm'], ['sprichwort', 1, 'wenn die katze weg ist tanzen die mäuse'],
    ['maerchen', 1, 'Hänsel & Gretel'], ['sport', 2, '42,195'], ['denken', 0, 'jeder monat'], ['all', 1, 'Neil Amstrong'], ['emoji', 2, 'kevin allein zuhause'], ['kohle', 3, '500€'], ['deutschland', 0, 'sechzehn']];
  for (const [c, r, t] of yes) assert.ok(judge(find(c, r), t), `sollte richtig sein: ${t}`);
  const no = [['erdkunde', 1, 'Sydney oder Canberra'], ['deutschland', 2, '1988'], ['deutschland', 2, '1988 1989'], ['zocken', 2, '3 oder 4'], ['kohle', 0, 'Yuan'],
    ['erdkunde', 3, 'Malta'], ['mathe', 0, '65'], ['sprichwort', 0, 'vogel'], ['zocken', 3, 'Zelda'], ['labor', 1, 'Silber'], ['sport', 1, 'Tischtennis']];
  for (const [c, r, t] of no) assert.ok(!judge(find(c, r), t), `sollte falsch sein: ${t}`);
  assert.deepEqual(readNumbers('1.300'), [1300]);
});

function setup(n) {
  let t = 1_000_000;
  const g = new Game({ categories: CATEGORIES, now: () => t, rng: () => 0.37 });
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

test('Wiederkommen behält Punkte, voller Raum lehnt ab, Rauswurf hält das Spiel am Laufen', () => {
  const { g, ps, wait } = setup(3);
  ps[1].score = 700;
  g.setOnline(ps[1].id, false);
  assert.equal(g.join({ token: 'neu', name: 's1' }).player, ps[1]);
  assert.equal(ps[1].score, 700);
  g.s.size = 3;
  assert.ok(g.join({ token: 'x', name: 'Zuviel' }).error);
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
