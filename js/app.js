import { CATEGORIES } from './questions.js';
import { Game, TIMES, VALUES, gain } from './engine.js';
import { HostNet, ClientNet, newCode, cleanCode } from './net.js';
import { play, unlock, confetti, animate, countTo, floater, buzzPhone, isMuted, setMuted, calm } from './fx.js';

const $ = (id) => document.getElementById(id);
const FACES = ['🦊', '🐥', '🐸', '🐳', '🐷', '🐙'];
const DAY = 6 * 60 * 60 * 1000;

const store = {
  get(area, key) { try { return JSON.parse(area.getItem(key)); } catch { return null; } },
  set(area, key, v) { try { area.setItem(key, JSON.stringify(v)); } catch { /* voll oder privat */ } },
  del(area, key) { try { area.removeItem(key); } catch { /* egal */ } },
};
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const points = (n) => `${n < 0 ? '−' : ''}${Math.abs(n).toLocaleString('de-DE')}`;

let me = null;        // eigene Spieler-ID
let view = null;      // letzter Spielstand
let game = null;      // nur beim Host
let net = null;
let room = null;      // { role, code, token, name }
let deadline = 0;
let total = 1;
let buzzSeen = 0;
let buzzSent = '';
let submitted = '';
let size = 4;
let step = 100;

// ---------------------------------------------------------------- Start

const sizes = $('sizes');
for (let i = 1; i <= 6; i++) {
  const b = el('button', '', String(i));
  b.type = 'button';
  b.setAttribute('aria-pressed', String(i === size));
  b.onclick = () => {
    size = i;
    [...sizes.children].forEach((x, k) => x.setAttribute('aria-pressed', String(k + 1 === i)));
    $('create').textContent = i === 1 ? 'Solo starten' : 'Raum öffnen';
  };
  sizes.append(b);
}

$('name').value = store.get(localStorage, 'kd-name') || '';
$('code').addEventListener('input', (e) => { e.target.value = cleanCode(e.target.value); });

function askName() {
  const name = $('name').value.replace(/\s+/g, ' ').trim();
  if (!name) {
    toast('Wie heißt du? Trag erst deinen Namen ein.');
    $('name').focus();
    animate($('name'), [{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 220, iterations: 2 });
    return null;
  }
  store.set(localStorage, 'kd-name', name);
  return name;
}

$('create').onclick = () => {
  const name = askName();
  if (name) host({ code: newCode(), name, token: token() });
};
$('joinDoor').onsubmit = (e) => {
  e.preventDefault();
  const code = cleanCode($('code').value);
  if (code.length < 4) { toast('Der Raumcode hat 4 Buchstaben.'); $('code').focus(); return; }
  const name = askName();
  if (!name) return;
  const old = store.get(localStorage, 'kd-client');
  connect({ code, name, token: old && old.code === code && old.name === name ? old.token : token() });
};

// ---------------------------------------------------------------- Host

function host({ code, name, token: tok, saved = null }) {
  room = { role: 'host', code, token: tok, name };
  let saveTimer = 0;
  const save = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!game) return;
      store.set(localStorage, 'kd-host', { ...room, at: Date.now(), state: game.s });
      store.set(sessionStorage, 'kd-session', { role: 'host' });
    }, 120);
  };
  game = new Game({
    categories: CATEGORIES,
    saved,
    onChange: () => { save(); publish(); },
  });
  if (!saved) game.s.size = size;
  else me = game.s.players.find((p) => p.host)?.id ?? null;
  me = game.join({ token: tok, name, host: true }).player.id;

  // Uhr im Worker: läuft auch weiter, wenn der Tab kurz im Hintergrund ist.
  const worker = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),100)'], { type: 'text/javascript' })));
  const current = game;
  worker.onmessage = () => { if (game === current) game.tick(); else worker.terminate(); };

  if (game.s.size === 1) {
    if (!saved) startGame();
  } else {
    $('lobbyNet').textContent = 'Raum wird geöffnet …';
    net = new HostNet({
      code,
      resume: !!saved,
      onReady: (c) => { room.code = c; $('lobbyNet').textContent = ''; showCode(); save(); },
      onMessage: fromClient,
      onGone: (conn) => { if (net && conn.pid && ![...net.conns].some((x) => x.pid === conn.pid)) game?.setOnline(conn.pid, false); },
      onError: (t) => { $('lobbyNet').textContent = t; toast(t); },
    });
  }
  publish();
}

function publish() {
  if (!game) return;
  const v = game.view();
  net?.broadcast({ t: 'state', v });
  render(v);
}

function fromClient(conn, m) {
  if (!game || !net) return; // Raum ist schon zu
  if (m.t === 'join') {
    const r = game.join({ token: String(m.token || '').slice(0, 64), name: m.name });
    if (r.error) return net.send(conn, { t: 'no', text: r.error });
    for (const c of net.conns) if (c !== conn && c.pid === r.player.id) { c.pid = null; net.drop(c); }
    conn.pid = r.player.id;
    net.send(conn, { t: 'you', id: r.player.id });
    net.send(conn, { t: 'state', v: game.view() });
    play('join');
    return;
  }
  if (conn.pid) action(conn.pid, m);
}

function action(pid, m) {
  if (m.t === 'pick') game.pick(pid, m.col, m.row);
  else if (m.t === 'answer') game.answer(pid, m.qid, m.text);
  else if (m.t === 'buzz') game.buzz(pid, m.qid, m.round, m.ms);
  else if (m.t === 'leave') {
    const c = [...(net?.conns || [])].find((x) => x.pid === pid);
    if (c) { c.pid = null; net.drop(c); }
    if (game.s.phase === 'lobby') game.setOnline(pid, false); else game.leave(pid);
  }
}

const act = (m) => (game ? action(me, m) : net?.send(m));

function startGame() {
  const played = store.get(localStorage, 'kd-played') || [];
  if (!game.start(played)) return;
  store.set(localStorage, 'kd-played', [...played, ...game.s.boards.flat()].slice(-48));
}

// ---------------------------------------------------------------- Mitspieler

function connect({ code, name, token: tok }) {
  room = { role: 'client', code, token: tok, name };
  $('join').disabled = true;
  $('join').textContent = 'Verbinde …';
  const mine = net = new ClientNet({
    code,
    hello: () => ({ t: 'join', token: tok, name }),
    onMessage: (m) => {
      if (net !== mine) return; // schon gegangen
      if (m.t === 'you') {
        me = m.id;
        store.set(localStorage, 'kd-client', { ...room, at: Date.now() });
        store.set(sessionStorage, 'kd-session', { role: 'client' });
        showCode();
      } else if (m.t === 'state') render(m.v);
      else if (m.t === 'no') { leave(); toast(m.text); }
      else if (m.t === 'closed') {
        store.del(localStorage, 'kd-client');
        // Siegerehrung stehen lassen, sonst zurück zur Startseite
        if (view?.phase === 'final') { net?.close(); store.del(sessionStorage, 'kd-session'); $('waitAgain').hidden = true; } else leave();
        toast('Der Host hat den Raum geschlossen.');
      }
      else if (m.t === 'kicked') { store.del(localStorage, 'kd-client'); leave(); toast('Der Host hat dich aus dem Raum entfernt.'); }
    },
    onStatus: (s) => {
      if (net !== mine) return;
      $('offline').hidden = !(s === 'off' && view);
      if (s === 'missing') { leave(); toast(`Raum ${code} gibt es gerade nicht. Stimmt der Code?`); }
      if (s === 'failed') { leave(); toast('Das hat nicht geklappt. Prüf dein Internet oder versuch ein anderes WLAN.'); }
    },
  });
}

function leave() {
  if (net) { if (game) net.broadcast({ t: 'closed' }); else net.send({ t: 'leave' }); }
  if ($('exitAsk').open) $('exitAsk').close();
  const closing = net;
  setTimeout(() => closing?.close(), 300);
  net = null; game = null; view = null; me = null; room = null; deadline = 0;
  store.del(sessionStorage, 'kd-session');
  $('join').disabled = false;
  $('join').textContent = 'Beitreten';
  $('offline').hidden = true;
  toggleHost(false);
  show('home');
  offerResume();
}

document.querySelectorAll('[data-leave]').forEach((b) => {
  b.onclick = () => {
    const alone = view?.players.length < 2, over = view?.phase === 'final', lobby = view?.phase === 'lobby';
    if (over || (lobby && (!game || alone))) return quit();
    $('exitText').textContent = !game && view.cur?.who === me ? 'Du bist gerade am Antworten. Gehst du jetzt, zählt das als falsch und kostet die Hälfte.' : !game ? 'Deine Punkte bleiben stehen. Solange der Raum offen ist, kannst du über die Startseite wieder einsteigen.'
      : view.size === 1 ? 'Dein Spiel bleibt gespeichert. Über die Startseite kannst du weiterspielen.'
        : 'Du bist der Host. Wenn du gehst, ist das Spiel für alle vorbei.';
    $('exitStay').textContent = lobby ? 'Hierbleiben' : 'Weiterspielen';
    $('exitTitle').textContent = lobby ? 'Raum schließen?' : 'Spiel verlassen?';
    $('exitAsk').showModal();
  };
});
function quit() {
  const running = view && !['lobby', 'final'].includes(view.phase);
  // Mitspieler und Solo-Spiele dürfen zurückkommen
  if (game && !(running && view.size === 1)) store.del(localStorage, 'kd-host');
  if (!game && !running) store.del(localStorage, 'kd-client');
  leave();
}
$('exitGo').onclick = quit;
$('offlineExit').onclick = quit;

// ---------------------------------------------------------------- Weiterspielen

function resumeHost(h) { size = h.state.size; host({ ...h, saved: h.state }); }

function offerResume() {
  const h = store.get(localStorage, 'kd-host'), c = store.get(localStorage, 'kd-client');
  const fresh = (x) => x && Date.now() - x.at < DAY;
  const pick = fresh(h) && h.state.phase !== 'final' ? () => resumeHost(h) : fresh(c) ? () => connect(c) : null;
  const what = fresh(h) && h.state.phase !== 'final' ? (h.state.size === 1 ? 'Dein Solo-Spiel läuft noch.' : `Dein Raum ${h.code} ist noch offen.`) : fresh(c) ? `Du warst gerade in Raum ${c.code}.` : '';
  $('resume').hidden = !pick;
  if (!pick) return;
  $('resume').firstElementChild.textContent = what;
  $('resume').lastElementChild.onclick = pick;
}

// ---------------------------------------------------------------- Warteraum

const link = () => `${location.origin}${location.pathname}?raum=${room.code}`;

function showCode() {
  if (!room) return;
  $('lobbyCode').textContent = room.code;
  $('roomTag').textContent = view?.size === 1 ? '' : `Raum ${room.code}`;
  const q = window.qrcode(0, 'M');
  q.addData(link());
  q.make();
  $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
}

$('share').onclick = async () => {
  const data = { title: 'Quiz Duell', text: `Komm in meinen Raum ${room.code}:`, url: link() };
  const touch = matchMedia('(pointer: coarse)').matches;
  try {
    if (touch && navigator.share) return void await navigator.share(data);
    await navigator.clipboard.writeText(data.url);
    toast('Link kopiert.');
  } catch (e) {
    if (e?.name !== 'AbortError') prompt('Link zum Kopieren:', data.url);
  }
};
$('start').onclick = startGame;
$('again').onclick = startGame;

// ---------------------------------------------------------------- Anzeige

function show(name) {
  if (document.body.dataset.screen === name && !$(name).hidden) return;
  document.body.dataset.screen = name;
  for (const s of ['home', 'lobby', 'game', 'final']) $(s).hidden = s !== name;
  scrollTo(0, 0);
  if (name === 'game' || name === 'lobby') keepAwake();
}

let lock = null;
async function keepAwake() {
  try { if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen'); } catch { /* Stromsparmodus */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && view) keepAwake(); });

const name = (id) => view.players.find((p) => p.id === id)?.name ?? 'Jemand';
const mine = () => view.players.find((p) => p.id === me);

function render(v) {
  const old = view;
  view = v;
  deadline = performance.now() + v.left;
  if (v.phase === 'lobby') { show('lobby'); drawLobby(old); } else if (v.phase === 'final') { show('final'); if (old?.phase !== 'final') drawFinal(); } else {
    show('game');
    drawBoard(old);
    drawCard(old);
    drawPlayers(old);
  }
  drawHost();
}

function drawLobby(old) {
  const list = $('slots');
  if (old?.phase === 'lobby' && headcount(old) < headcount(view)) play('join');
  list.replaceChildren(...Array.from({ length: view.size }, (_, i) => {
    const p = view.players[i], li = el('li', p ? `slot c${p.color}` : 'slot empty');
    li.append(el('span', 'face', p ? FACES[p.color] : ''), el('b', '', p ? p.name : 'Noch frei'));
    if (p) li.append(el('small', '', [p.host && 'Host', p.id === me && 'du'].filter(Boolean).join(', ')));
    if (p && !old?.players?.some((x) => x.id === p.id)) animate(li, [{ transform: 'scale(.6) rotate(-4deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420 });
    return li;
  }));
  const isHost = !!game, full = view.players.length === view.size;
  $('crewTitle').textContent = full ? 'Alle da!' : `${view.players.length} von ${view.size} sind da`;
  $('start').hidden = !isHost;
  $('start').textContent = full ? 'Los geht’s' : view.players.length === 1 ? 'Allein starten' : 'Schon mal starten';
  $('waitHost').hidden = isHost;
}
const headcount = (x) => x.players.length;

// Board: 6 Kategorien mit je 4 Feldern. Am Handy liegt es quer gedreht.
function drawBoard(old) {
  const b = $('board'), key = `${view.board}|${view.cats.map((c) => c.name)}`;
  if (b.dataset.key !== key) {
    b.dataset.key = key;
    b.replaceChildren(...view.cats.map((c, col) => {
      const d = el('div', 'col');
      const head = el('h3', 'cat');
      head.append(el('span', 'ico', c.icon), el('span', '', c.name));
      d.append(head, ...VALUES.map((val, row) => {
        const t = el('button', 'tile', String(val * (view.board + 1)));
        t.type = 'button';
        t.dataset.key = `${col}-${row}`;
        t.setAttribute('aria-label', `${c.name}, ${val * (view.board + 1)} Punkte`);
        t.onclick = () => { act({ t: 'pick', col, row }); };
        return t;
      }));
      return d;
    }));
  }
  const myTurn = view.phase === 'board' && view.turn === me;
  b.classList.toggle('mine', myTurn);
  b.querySelectorAll('.tile').forEach((t) => {
    const used = view.used.includes(t.dataset.key);
    t.classList.toggle('used', used);
    t.disabled = used || !myTurn;
  });
  $('boardTag').textContent = view.board ? 'Board 2, doppelte Punkte' : 'Board 1';
  $('roomTag').textContent = view.size === 1 || !room ? '' : `Raum ${room.code}`;
  const t = $('turn'), p = view.players.find((x) => x.id === view.turn);
  t.className = `turn c${p?.color ?? 0}${myTurn ? ' you' : ''}`;
  t.textContent = view.phase === 'intro' ? '' : myTurn ? 'Du bist dran! Wähl ein Feld' : `${p?.name ?? ''} ist dran`;
  if (myTurn && old?.phase !== 'board') buzzPhone(40);

  const slam = $('slam');
  if (view.phase === 'intro' && (old?.phase !== 'intro' || old.board !== view.board)) {
    $('slamTop').textContent = view.board ? 'Board 2' : 'Board 1';
    $('slamSub').textContent = view.board ? 'Ab jetzt zählt alles doppelt' : `${name(view.turn)} fängt an`;
    b.classList.add('wait');
    const slamAt = view.board ? 0 : opener(view.left - 4100), boardNo = view.board;
    setTimeout(() => {
      if (view?.phase !== 'intro' || view.board !== boardNo) return;
      slam.hidden = false;
      play('slam');
    }, slamAt);
    setTimeout(() => {
      if (!view?.cats) return;
      slam.hidden = true;
      b.classList.remove('wait');
      play('deal');
      b.querySelectorAll('.col').forEach((c, i) => [...c.children].forEach((x, j) => animate(x, [
        { transform: 'translateY(-40px) rotateX(80deg)', opacity: 0 }, { transform: 'none', opacity: 1 },
      ], { duration: 460, delay: i * 70 + j * 90 })));
    }, slamAt + Math.max(0, Math.min(2100, view.left - slamAt - 1500)));
  } else if (view.phase !== 'intro') { slam.hidden = true; b.classList.remove('wait'); }
}

// Intro aus Blender. Gibt zurück, wann die Board-Ansage starten darf.
function opener(room4video) {
  const box = $('opener'), v = box.firstElementChild;
  if (calm.matches || room4video < 2000) return 0;
  const end = () => { box.classList.add('gone'); setTimeout(() => { box.hidden = true; }, 350); };
  box.hidden = false;
  box.classList.remove('gone');
  v.currentTime = 0;
  v.play().then(() => setTimeout(() => play('impact'), 600)).catch(end);
  setTimeout(end, 2650);
  return 2700;
}

function drawCard(old) {
  const c = view.cur, card = $('card');
  if (!c) { card.hidden = true; document.activeElement === $('answer') && $('answer').blur(); return; }
  const fresh = card.hidden || old?.qid !== view.qid;
  card.hidden = false;
  if (fresh) {
    $('cardCat').textContent = c.cat;
    $('cardValue').textContent = c.value;
    $('cardQ').textContent = c.q;
    $('cardBig').hidden = !c.big;
    $('cardBig').textContent = c.big;
    $('cardBig').classList.toggle('letters', /[A-Z]/.test(c.big));
    $('cardImg').hidden = !c.img;
    if (c.img) { $('cardImg').src = c.img; $('cardImg').alt = c.img.includes('flaggen') ? 'Gesuchte Flagge' : 'Nahaufnahme'; }
    $('cardImg').classList.toggle('photo', !!c.img && !c.img.includes('flaggen'));
    flyIn(card, c);
    play('pick');
  }

  const phaseKey = `${view.phase}|${c.who}|${c.round}`, oldKey = old?.cur && old.qid === view.qid ? `${old.phase}|${old.cur.who}|${old.cur.round}` : '';
  const changed = fresh || phaseKey !== oldKey;
  total = { answer: c.steal ? TIMES.steal : TIMES.answer, buzz: TIMES.buzz, reveal: TIMES.reveal }[view.phase] || 1;
  card.dataset.phase = view.phase;

  const answering = view.phase === 'answer', my = answering && c.who === me;
  $('answerForm').hidden = !my;
  $('thinking').hidden = !answering || my;
  if (my && changed) {
    $('answer').value = '';
    $('answer').disabled = false;
    submitted = '';
    $('answer').placeholder = c.steal ? `Schnell! Es geht um ${points(gain(c, true))}` : 'Deine Antwort';
    $('answer').focus({ preventScroll: true });
  }
  if (answering && !my) {
    const p = view.players.find((x) => x.id === c.who);
    $('thinking').className = `thinking c${p?.color ?? 0}`;
    $('thinking').replaceChildren(el('span', 'face', FACES[p?.color ?? 0]), el('span', '', c.steal ? `${name(c.who)} war am schnellsten und tippt` : `${name(c.who)} überlegt`), el('i', 'dots'));
  }
  if (answering && c.steal && changed) { play('buzz'); animate(card, [{ transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 260 }); }

  // Buzzer
  const buzz = view.phase === 'buzz', out = c.tries.some((t) => t.who === me), key = `${view.qid}|${c.round}`;
  $('buzzZone').hidden = !buzz;
  if (buzz) {
    if (changed) { buzzSeen = performance.now(); if (!out) { play('open'); buzzPhone([60, 40, 60]); } }
    const sent = buzzSent === key;
    $('buzz').hidden = out;
    $('buzz').classList.toggle('pressed', sent);
    $('buzzText').textContent = out ? 'Die anderen dürfen jetzt klauen' : sent ? 'Gebuzzert!' : `Weißt du es? Klau dir ${points(gain(c, true))} Punkte!`;
  }

  // Bisherige Versuche
  $('tries').replaceChildren(...c.tries.map((t) => {
    const p = view.players.find((x) => x.id === t.who), li = el('li', `try c${p?.color ?? 0} ${t.ok ? 'ok' : 'no'}`);
    li.append(el('b', '', p?.name ?? 'Jemand'), el('span', '', t.text ? `„${t.text}“` : t.steal ? 'gebuzzert, aber keine Antwort' : 'keine Antwort'), el('em', '', t.delta ? `${t.delta > 0 ? '+' : '−'}${Math.abs(t.delta)}` : '±0'));
    return li;
  }));
  const before = old?.cur && old.qid === view.qid ? old.cur.tries.length : 0;
  if (c.tries.length > before) {
    const t = c.tries.at(-1);
    if (t.ok) {
      play('right');
      const r = card.getBoundingClientRect();
      const n = t.who === me ? 70 : 32;
      confetti(r.left + 10, r.top + 20, n);
      confetti(r.right - 10, r.top + 20, n);
    } else if (t.delta) {
      play('wrong');
      if (t.who === me) buzzPhone(250);
      animate(card, [0, -14, 12, -9, 6, 0].map((x) => ({ transform: `translateX(${x}px) rotate(${x / 12}deg)` })), { duration: 420, easing: 'linear' });
    }
  }

  // Auflösung
  const rev = view.phase === 'reveal';
  $('reveal').hidden = !rev;
  if (rev) {
    if (c.full && changed) { $('cardImg').src = c.full; animate($('cardImg'), [{ transform: 'scale(2.4)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
    $('solution').textContent = c.solution;
    $('note').textContent = c.note;
    $('next').hidden = !game;
    if (changed) {
      animate($('solution'), [{ transform: 'scale(.4) rotate(-6deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480 });
      $('answer').blur();
      if (!c.tries.some((t) => t.ok)) play('tick');
    }
  }
}

// Die Karte wächst aus dem angetippten Feld heraus.
function flyIn(card, c) {
  const tile = $('board').querySelector(`[data-key="${c.col}-${c.row}"]`);
  if (!tile) return;
  const a = tile.getBoundingClientRect(), b = card.getBoundingClientRect();
  const dx = a.left + a.width / 2 - b.left - b.width / 2, dy = a.top + a.height / 2 - b.top - b.height / 2;
  animate(card, [
    { transform: `perspective(1400px) translate(${dx}px,${dy}px) scale(${a.width / b.width},${a.height / b.height}) rotateY(180deg)`, opacity: 0.4 },
    { transform: 'none', opacity: 1 },
  ], { duration: 560, easing: 'cubic-bezier(.2,.85,.25,1.05)' });
}

function drawPlayers(old) {
  const list = $('players'), ids = view.players.map((p) => p.id).join();
  if (list.dataset.ids !== ids) {
    list.dataset.ids = ids;
    list.style.setProperty('--n', view.players.length);
    list.replaceChildren(...view.players.map((p) => {
      const li = el('li', '');
      li.dataset.id = p.id;
      li.append(el('span', 'face', FACES[p.color]), el('b', 'who', p.name + (p.id === me ? ' (du)' : '')), el('output', 'score'));
      li.lastChild.dataset.v = p.score;
      return li;
    }));
  }
  for (const p of view.players) {
    const li = list.querySelector(`[data-id="${p.id}"]`), was = old?.players.find((x) => x.id === p.id);
    const active = view.cur ? view.cur.who === p.id : view.turn === p.id;
    li.className = `player c${p.color}${active ? ' active' : ''}${p.online ? '' : ' away'}${view.cur?.tries.some((t) => t.who === p.id && !t.ok) ? ' out' : ''}`;
    countTo(li.querySelector('.score'), p.score);
    if (was && was.score !== p.score && old.phase !== 'final') floater(li, p.score - was.score);
  }
}

function drawFinal() {
  const list = [...view.players].sort((a, b) => b.score - a.score), top = list[0];
  const winners = list.filter((p) => p.score === top.score);
  $('winner').textContent = winners.map((p) => p.name).join(' & ');
  $('ranking').replaceChildren(...list.map((p, i) => {
    const li = el('li', `rank c${p.color}`);
    li.append(el('span', 'place', `${list.findIndex((x) => x.score === p.score) + 1}.`), el('span', 'face', FACES[p.color]), el('b', '', p.name), el('small', '', `${p.right} richtig, ${p.wrong} falsch`), el('output', '', points(p.score)));
    animate(li, [{ transform: 'translateX(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, delay: 300 + (list.length - i) * 220 });
    return li;
  }));
  const best = (key, min) => { const m = Math.max(...list.map((p) => p[key])); const who = list.filter((p) => p[key] === m); return m >= min && who.length < list.length ? who.map((p) => p.name).join(' & ') : ''; };
  const awards = view.players.length > 1 ? [['Langfinger', 'die meisten Fragen geklaut', best('steals', 1)], ['Mut zur Lücke', 'am häufigsten selbstbewusst falsch', best('wrong', 1)]] : [];
  $('awards').replaceChildren(...awards.filter((a) => a[2]).map(([title, why, who]) => { const li = el('li'); li.append(el('b', '', title), el('span', '', who), el('small', '', why)); return li; }));
  $('again').hidden = !game;
  $('waitAgain').hidden = !!game;
  play('win');
  const burst = (n) => { if (view?.phase !== 'final' || n < 0) return; confetti(innerWidth * (0.2 + Math.random() * 0.6), innerHeight * 0.35, 80); setTimeout(() => burst(n - 1), 650); };
  burst(5);
}

// ---------------------------------------------------------------- Eingaben

$('answerForm').onsubmit = (e) => { e.preventDefault(); submit(true); };
function submit(tapped = false) {
  const text = $('answer').value.trim(), key = `${view.qid}|${view.cur?.round}`;
  if (submitted === key) return;
  if (!text) return tapped && toast('Da steht noch nichts. Ohne Antwort verlierst du die Hälfte.');
  submitted = key;
  $('answer').disabled = true;
  act({ t: 'answer', qid: view.qid, text });
}
$('next').onclick = () => game?.next();

function pressBuzz() {
  if (view?.phase !== 'buzz' || $('buzz').hidden) return;
  const key = `${view.qid}|${view.cur.round}`;
  if (buzzSent === key) return;
  buzzSent = key;
  $('buzz').classList.add('pressed');
  $('buzzText').textContent = 'Gebuzzert!';
  play('buzz');
  buzzPhone(90);
  act({ t: 'buzz', qid: view.qid, round: view.cur.round, ms: performance.now() - buzzSeen });
}
$('buzz').addEventListener('pointerdown', (e) => { e.preventDefault(); pressBuzz(); });
$('buzz').addEventListener('click', pressBuzz);
addEventListener('keydown', (e) => {
  if (e.code === 'Space' && view?.phase === 'buzz' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); pressBuzz(); }
  if (e.key === 'Escape') toggleHost(false);
});

const hero = $('heroBuzz');
hero.addEventListener('pointerdown', () => {
  unlock();
  hero.classList.add('pressed');
  play('buzz');
  const r = hero.getBoundingClientRect();
  confetti(r.left + r.width / 2, r.top + r.height / 3, 26);
  setTimeout(() => hero.classList.remove('pressed'), 180);
});
// Je nach Browser zählt erst das Loslassen als Berührung.
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, unlock, true);

const muteLabel = () => { const off = isMuted(); $('mute').classList.toggle('off', off); $('mute').setAttribute('aria-pressed', String(!off)); $('mute').title = off ? 'Ton einschalten' : 'Ton ausschalten'; };
$('mute').onclick = () => {
  setMuted(!isMuted());
  muteLabel();
  play('join');
  toast(isMuted() ? 'Ton ist jetzt aus.' : 'Ton ist jetzt an.');
};
muteLabel();

document.querySelectorAll('[data-open]').forEach((b) => { b.onclick = () => $(b.dataset.open).showModal(); });
document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => b.closest('dialog').close(); });

// Uhr: Balken und Sekunden auf der Karte
let lastSec = -1;
(function clock() {
  requestAnimationFrame(clock);
  if (!view?.cur) return;
  const left = Math.max(0, deadline - performance.now()), sec = Math.ceil(left / 1000);
  $('clockBar').style.transform = `scaleX(${Math.min(1, left / total)})`;
  if (sec === lastSec) return;
  lastSec = sec;
  $('clockNum').textContent = view.phase === 'reveal' ? '' : String(sec);
  const hot = view.phase !== 'reveal' && sec <= 5;
  $('card').classList.toggle('hot', hot);
  if (hot && sec > 0) play('tick');
  // Zeit um: Was im Feld steht, zählt.
  if (sec === 0 && view.phase === 'answer' && view.cur.who === me) submit();
}());

// ---------------------------------------------------------------- Host-Menü

function toggleHost(open) {
  const m = $('hostMenu');
  m.classList.toggle('open', open);
  m.inert = !open;
  $('hostToggle').setAttribute('aria-expanded', String(open));
}
$('hostToggle').onclick = () => toggleHost(!$('hostMenu').classList.contains('open'));
$('hostClose').onclick = () => toggleHost(false);

for (const n of [50, 100, 500]) {
  const b = el('button', '', `±${n}`);
  b.type = 'button';
  b.setAttribute('role', 'radio');
  b.setAttribute('aria-checked', String(n === step));
  b.onclick = () => { step = n; [...$('steps').children].forEach((x) => x.setAttribute('aria-checked', String(x === b))); };
  $('steps').append(b);
}

function drawHost() {
  const on = !!game && !['lobby', 'final'].includes(view.phase);
  $('hostToggle').hidden = !on;
  if (!on) return toggleHost(false);
  const list = $('hostPlayers'), ids = view.players.map((p) => p.id).join();
  if (list.dataset.ids !== ids) {
    list.dataset.ids = ids;
    list.replaceChildren(...view.players.map((p) => {
      const li = el('li', `c${p.color}`);
      const mk = (text, label, fn, cls = 'pm') => { const b = el('button', cls, text); b.type = 'button'; b.setAttribute('aria-label', label); b.onclick = fn; return b; };
      const input = el('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.setAttribute('aria-label', `Punktestand von ${p.name}`);
      const commit = () => { const n = parseInt(input.value.replace(/[−–]/g, '-').replace(/[^\d-]/g, ''), 10); if (Number.isFinite(n)) game.setScore(p.id, n); };
      input.onchange = commit;
      input.onkeydown = (e) => { if (e.key === 'Enter') input.blur(); };
      li.append(el('b', '', p.name), mk('−', `${p.name} Punkte abziehen`, () => game.adjust(p.id, -step)), input, mk('+', `${p.name} Punkte geben`, () => game.adjust(p.id, step)));
      li.append(p.host ? el('span', 'x') : mk('Entfernen', `${p.name} entfernen`, () => {
        if (!confirm(`${p.name} aus dem Spiel entfernen?`)) return;
        const c = [...net.conns].find((x) => x.pid === p.id);
        game.kick(p.id);
        if (c) { net.send(c, { t: 'kicked' }); c.pid = null; setTimeout(() => net?.drop(c), 300); }
      }, 'x'));
      li.dataset.id = p.id;
      return li;
    }));
  }
  for (const p of view.players) {
    const input = list.querySelector(`[data-id="${p.id}"] input`);
    if (document.activeElement !== input) input.value = p.score;
  }

  const src = view.cur || view.last;
  $('hostLast').hidden = !src?.tries.length;
  if (src?.tries.length) {
    $('hostLastTitle').textContent = view.cur ? 'Bewertung ändern' : 'Letzte Bewertung ändern';
    $('hostTries').replaceChildren(...src.tries.map((t, i) => {
      const li = el('li'), b = el('button', 'btn small alt', t.ok ? 'Doch falsch' : 'Doch richtig');
      b.type = 'button';
      b.onclick = () => game.overrule(i);
      li.append(el('span', '', `${name(t.who)}: ${t.text ? `„${t.text}“` : 'keine Antwort'}`), b);
      return li;
    }));
  }
  $('hostSkip').textContent = { board: 'Nächsten Spieler dranlassen', answer: 'Frage auflösen', buzz: 'Frage auflösen', reveal: 'Weiter' }[view.phase] || 'Überspringen';
  $('hostSkip').disabled = view.phase === 'intro';
  $('hostEnd').textContent = view.board ? 'Spiel beenden und auswerten' : 'Direkt zu Board 2';
  $('hostEnd').disabled = !['board', 'reveal'].includes(view.phase);
}
$('hostSkip').onclick = () => game.skip();
$('hostEnd').onclick = () => { if (confirm(view.board ? 'Spiel jetzt beenden und Sieger küren?' : 'Rest von Board 1 überspringen?')) game.endBoard(); };
$('hostLobby').onclick = () => {
  if (!confirm('Spiel abbrechen? Alle Punkte sind dann weg.')) return;
  if (view.size === 1) { store.del(localStorage, 'kd-host'); leave(); } else game.backToLobby();
};

// ---------------------------------------------------------------- Kleinkram

// Bildschirmtastatur: Spielfläche auf den sichtbaren Rest schrumpfen,
// damit Frage und Antwortfeld immer zu sehen sind (vor allem auf iOS).
const vv = window.visualViewport;
function fit() {
  const typing = document.activeElement === $('answer') && vv.height < 560;
  document.body.classList.toggle('tight', typing);
  document.documentElement.style.setProperty('--vvh', `${vv.height}px`);
  if (view?.cur) scrollTo(0, 0);
}
if (vv) {
  vv.addEventListener('resize', fit);
  $('answer').addEventListener('focus', () => setTimeout(fit, 350));
  $('answer').addEventListener('blur', () => setTimeout(fit, 60));
  fit();
}

let toastTimer = 0;
function toast(text) {
  const t = $('toast');
  t.textContent = text;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 4200);
}

addEventListener('beforeunload', (e) => { if (game && net && view && !['lobby', 'final'].includes(view.phase)) e.preventDefault(); });

// Geteilter Link oder Neuladen mitten im Spiel
const wanted = cleanCode(new URLSearchParams(location.search).get('raum'));
const session = store.get(sessionStorage, 'kd-session');
const savedHost = store.get(localStorage, 'kd-host'), savedClient = store.get(localStorage, 'kd-client');
if (session?.role === 'host' && savedHost && Date.now() - savedHost.at < DAY) resumeHost(savedHost);
else if (session?.role === 'client' && savedClient && Date.now() - savedClient.at < DAY) connect(savedClient);
else {
  offerResume();
  if (wanted.length === 4) {
    $('code').value = wanted;
    document.body.classList.add('invited');
    if (!$('name').value) $('name').focus();
  }
}
if (calm.matches) document.body.classList.add('calm');
