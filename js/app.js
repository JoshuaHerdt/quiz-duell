import { CATEGORIES, THEMEN, PAKETE } from './questions.js';
import { Game, ROUND, TIMES, VALUES, gain, pickCategories, worth as baseWorth } from './engine.js';
import { feld, karteLaden, loesung, mini, rezeptkarte, werkbank, werkbankFertig } from './felder.js';
import { KARTEN } from './mitmachen.js';
import { initBauen, laden, oeffneBauen } from './eigene.js';
import { nachladen, ladeBestenliste, eintragen, online } from './cloud.js';
import { HostNet, ClientNet, newCode, cleanCode } from './net.js';
import { play, unlock, onBlocked, confetti, animate, countTo, floater, buzzPhone, isMuted, setMuted, calm, melody } from './fx.js';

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
let field = null;     // Eingabefeld der laufenden Mitmach-Runde
let fieldKey = '';
let nopeSeen = 0;
const fieldId = () => `${view.qid}|${view.cur?.stage || 0}`;
let hushTune = () => {};

// ---------------------------------------------------------------- Fragen-Pool

let eigene = [];      // selbst gebaute Kategorien, eigene und die von allen
const alle = () => [...CATEGORIES, ...eigene];
const katVon = (id) => CATEGORIES.find((c) => c.id === id) || eigene.find((c) => c.id === id);
const THEMA_TABS = [['', 'Alle'], ...Object.keys(PAKETE).map((t) => [t, THEMEN[t]]), ['*', 'Ausgewählt'], ['user', '⭐ User erstellt'], ...Object.entries(THEMEN).filter(([t]) => !PAKETE[t])];

// Reihenfolge = Reihenfolge im Spiel: 1 bis 6 auf Board 1, 7 bis 12 auf Board 2.
// Selbst gebaute (u_…) bleiben drin, auch wenn sie noch laden.
const bekannt = (id) => CATEGORIES.some((c) => c.id === id) || String(id).startsWith('u_');
let picks = (store.get(localStorage, 'kd-pool') || []).filter(bekannt).slice(0, ROUND);
let theme = '';

// Sets: gespeicherte Auswahl mit eigenem Namen. Ist eins aktiv, landet jede Änderung darin.
let sets = (store.get(localStorage, 'kd-sets') || []).filter((x) => x?.id && x.name);
let aktivSet = sets.some((x) => x.id === store.get(localStorage, 'kd-set-aktiv')) ? store.get(localStorage, 'kd-set-aktiv') : null;
const saveSets = () => { store.set(localStorage, 'kd-sets', sets); store.set(localStorage, 'kd-set-aktiv', aktivSet); };

function setPicks(list) {
  picks = list;
  store.set(localStorage, 'kd-pool', picks);
  const aktiv = sets.find((x) => x.id === aktivSet);
  if (aktiv) { aktiv.picks = [...picks]; saveSets(); }
  game?.setPicked(picks);
  drawPool();
}

const poolCards = new Map();
function poolCard(c) {
  const b = el('button', `poolCard${c.all ? ' alle' : ''}${c.eigen ? ' eigen' : ''}`);
  b.type = 'button';
  b.append(el('span', 'ico', c.icon), el('b', '', c.name), el('small', '', c.eigen ? `von ${c.von}${c.offen ? ' · nur hier' : ''}` : THEMEN[c.thema]), el('i'));
  b.onclick = () => {
    if (picks.includes(c.id)) return setPicks(picks.filter((x) => x !== c.id));
    if (picks.length >= ROUND) return toast(`${ROUND} Kategorien sind das Maximum. Nimm erst eine raus.`);
    play('tick');
    setPicks([...picks, c.id]);
  };
  poolCards.set(c.id, b);
  return b;
}
for (const c of CATEGORIES) $('poolGrid').append(poolCard(c));

// Familien-Weihnacht und Familienabend sind fertige Spiele: ein Knopf nimmt alle zwölf auf einmal.
// Ein aktives Set wird vorher beendet, damit es nicht überschrieben wird.
const festKnopf = el('button', 'festKnopf');
festKnopf.type = 'button';
festKnopf.onclick = () => { aktivSet = null; saveSets(); play('deal'); setPicks([...PAKETE[theme].ids]); toast(`Alle zwölf sind drin. ${PAKETE[theme].gruss}`); };
$('poolGrid').prepend(festKnopf);

// Selbst gebaute Karten kommen vorne in den Pool, sobald sie geladen sind
function eigeneKarten() {
  for (const [id, b] of poolCards) if (id.startsWith('u_')) { b.remove(); poolCards.delete(id); }
  $('poolGrid').prepend(...eigene.map(poolCard));
  drawPool();
}

function drawPool() {
  const n = picks.length, played = new Set(store.get(localStorage, 'kd-played') || []), find = $('poolFind').value.trim().toLowerCase();
  const paket = PAKETE[theme];
  let shown = 0;
  for (const c of alle()) {
    const b = poolCards.get(c.id), at = picks.indexOf(c.id);
    if (!b) continue;
    b.setAttribute('aria-pressed', String(at >= 0));
    b.classList.toggle('zwei', at >= 6);
    b.classList.toggle('alt', played.has(c.id));
    b.lastChild.textContent = at >= 0 ? `Board ${at < 6 ? 1 : 2}` : played.has(c.id) ? 'schon gespielt' : '';
    b.hidden = (theme === '*' ? at < 0 : theme && c.thema !== theme && c.auch !== theme && c.dazu !== theme) || (find && !`${c.name} ${THEMEN[c.thema] || ''} ${THEMEN[c.auch] || ''} ${c.von || ''}`.toLowerCase().includes(find));
    b.style.order = paket ? (paket.ids.indexOf(c.id) + 1 || 13) : '';   // im Paket: Reihenfolge wie im Spiel
    if (!b.hidden) shown++;
  }
  const festDrin = !!paket && paket.ids.every((id, i) => picks[i] === id);
  festKnopf.hidden = !paket || !!find;
  festKnopf.disabled = festDrin;
  festKnopf.textContent = festDrin ? '✓ Alle zwölf sind ausgewählt' : `${paket?.icon} Alle zwölf nehmen`;
  $('poolNone').hidden = shown > 0;
  $('poolNone').replaceChildren(theme === 'user' && !find ? 'Noch keine selbst gebauten Kategorien. ' : 'Hier ist nichts. Probier ein anderes Thema. ');
  if (theme === 'user' && !find) { const b = el('button', 'btn alt small', '✏️ Kategorie bauen'); b.type = 'button'; b.onclick = () => { $('pool').close(); oeffneBauen(); }; $('poolNone').append(b); }
  [...$('poolThemes').children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === theme)));
  $('poolCount').textContent = `${n} von ${ROUND}`;
  $('poolInfo').textContent = !n ? 'Nichts gewählt? Dann lost das Spiel alles aus.' : n === ROUND ? 'Beide Boards sind voll.' : `Die restlichen ${ROUND - n} lost das Spiel aus.`;
  $('poolClear').disabled = !n;
  drawTray();
  drawSets();
  const label = n ? `Fragen-Pool: ${n} gewählt` : 'Fragen-Pool';
  for (const id of ['poolLobby', 'poolFinal']) $(id).lastElementChild.textContent = label;
  const set = sets.find((x) => x.id === aktivSet);
  $('poolHome').querySelector('.sub').textContent = set ? `Set „${set.name}“ · ${n} gewählt` : n ? `${n} von ${ROUND} gewählt` : `${alle().length} Kategorien und Sets`;
  $('createPool').replaceChildren(...(n ? [`${n} Kategorie${n === 1 ? '' : 'n'} ausgewählt${set ? ` (Set „${set.name}“)` : ''}. `] : ['Kategorien werden ausgelost. ']));
  const ändern = el('button', 'link', n ? 'Ändern' : 'Selbst aussuchen');
  ändern.type = 'button';
  ändern.onclick = openPool;
  $('createPool').append(ändern);
}

// Die zwölf Plätze unten: so sieht das Spiel aus. Antippen nimmt eine Kategorie raus.
function drawTray() {
  $('tray').replaceChildren(...[0, 1].map((board) => {
    const row = el('div', 'trayRow');
    row.append(el('span', 'trayLabel', `Board ${board + 1}`));
    for (let i = board * 6; i < board * 6 + 6; i++) {
      const id = picks[i], c = id && katVon(id), slot = el('button', `fach${c ? ' voll' : ''}${c?.all ? ' alle' : ''}${c?.eigen ? ' eigen' : ''}`, c ? c.icon : id ? '…' : '');
      slot.type = 'button';
      slot.title = c ? `${c.name} (antippen zum Entfernen)` : 'frei, wird ausgelost';
      slot.setAttribute('aria-label', c ? `${c.name} entfernen` : 'Freier Platz');
      slot.disabled = !id;
      if (id) slot.onclick = () => setPicks(picks.filter((x) => x !== id));
      row.append(slot);
    }
    return row;
  }));
}

function drawSets() {
  const set = sets.find((x) => x.id === aktivSet);
  $('poolHint').textContent = set ? `Set „${set.name}“ ist aktiv: Jede Änderung wird darin gespeichert.` : 'Tippe an, was drankommen soll. Die ersten sechs landen auf Board 1.';
  $('setList').replaceChildren(...sets.map((x) => {
    const b = el('button', `setChip${x.id === aktivSet ? ' aktiv' : ''}`);
    b.type = 'button';
    b.append(el('b', '', x.name), el('small', '', x.id === aktivSet ? '✎' : String(x.picks.length)));
    b.onclick = () => {
      if (x.id === aktivSet) return askSet(x);
      aktivSet = x.id;
      saveSets();
      play('deal');
      theme = '*';
      setPicks(x.picks.filter(bekannt).slice(0, ROUND));
    };
    return b;
  }));
}

let setEdit = null;
function askSet(x = null) {
  setEdit = x;
  $('setTitle').textContent = x ? `Set „${x.name}“` : 'Neues Set';
  $('setText').textContent = x ? 'Umbenennen, löschen oder beenden. Beim Beenden bleibt deine Auswahl, wird aber nicht mehr ins Set gespeichert.' : picks.length ? `Deine aktuelle Auswahl (${picks.length}) kommt ins Set. Alles, was du danach änderst, wird automatisch mitgespeichert.` : 'Das Set startet leer. Alles, was du jetzt antippst, wird darin gespeichert.';
  $('setName').value = x?.name || '';
  $('setStop').hidden = !x;
  $('setDel').hidden = !x;
  $('setSave').textContent = x ? 'Umbenennen' : 'Set anlegen';
  $('setAsk').showModal();
  $('setName').focus();
}
$('setNew').onclick = () => askSet();
$('setForm').onsubmit = (e) => {
  e.preventDefault();
  const name = $('setName').value.replace(/\s+/g, ' ').trim();
  if (!name) { $('setName').focus(); return; }
  if (setEdit) setEdit.name = name;
  else { const x = { id: token().slice(0, 10), name, picks: [...picks] }; sets.push(x); aktivSet = x.id; }
  saveSets();
  $('setAsk').close();
  drawPool();
  toast(setEdit ? 'Set umbenannt.' : `Set „${name}“ angelegt.`);
};
$('setStop').onclick = () => { aktivSet = null; saveSets(); $('setAsk').close(); drawPool(); };
$('setDel').onclick = () => {
  if (!setEdit || !confirm(`Set „${setEdit.name}“ löschen? Die Kategorien selbst bleiben.`)) return;
  sets = sets.filter((x) => x !== setEdit);
  if (aktivSet === setEdit.id) aktivSet = null;
  saveSets();
  $('setAsk').close();
  drawPool();
};

for (const [t, text] of THEMA_TABS) {
  const b = el('button', t === 'alle' ? 'alle' : t === 'user' ? 'user' : PAKETE[t] ? t : '', text);
  b.type = 'button';
  b.dataset.t = t;
  b.onclick = () => { theme = t; drawPool(); $('poolGrid').scrollTop = 0; };
  $('poolThemes').append(b);
}
$('poolFind').oninput = drawPool;
$('poolClear').onclick = () => setPicks([]);
$('poolRandom').onclick = () => {
  play('deal');
  setPicks(pickCategories(CATEGORIES, [...(store.get(localStorage, 'kd-played') || []), ...picks], Math.random));
  theme = '*';
  $('poolFind').value = '';
  drawPool();
  picks.forEach((id, i) => animate(poolCards.get(id), [{ transform: 'rotateY(90deg) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: i * 45 }));
};
function openPool() { theme = ''; $('poolFind').value = ''; drawPool(); $('pool').showModal(); $('poolGrid').scrollTop = 0; }
for (const id of ['poolHome', 'poolLobby', 'poolFinal']) $(id).onclick = openPool;
drawPool();

// Selbst gebaute Kategorien laden (Netz oder Gerät)
async function eigeneLaden() {
  try {
    eigene = await laden();
    game?.addCategories(eigene);
    game?.setPicked(picks);
    eigeneKarten();
  } catch { /* ohne geht's auch */ }
}
initBauen({ toast: (t) => toast(t), name: () => $('name').value.trim(), gespeichert: () => eigeneLaden() });
$('bauenHome').onclick = oeffneBauen;
nachladen().finally(eigeneLaden);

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
    categories: alle(),
    saved,
    onChange: () => { save(); publish(); },
  });
  if (!saved) game.s.size = size;
  else me = game.s.players.find((p) => p.host)?.id ?? null;
  me = game.join({ token: tok, name, host: true }).player.id;
  game.setPicked(picks);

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
  else if (m.t === 'alle') game.submit(pid, m.qid, m.v);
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
  store.set(localStorage, 'kd-played', [...played, ...game.s.boards.flat()].slice(-84));
  setPicks([]); // Revanche soll neue Fragen bringen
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
      if (s === 'search' && !view) $('join').textContent = 'Suche Raum …';
      if (s === 'missing') { leave(); toast(`Raum ${code} ist nicht erreichbar. Stimmt der Code und ist beim Host die Seite offen?`); }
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
  dropField();
  hushTune();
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
  // Karten schon mal holen, damit sie später sofort da sind
  if (name === 'game') setTimeout(() => Object.keys(KARTEN).forEach(karteLaden), 5000);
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
  $('poolLobby').hidden = !isHost;
  $('wishes').hidden = !view.picked?.length;
  $('wishes').replaceChildren(el('b', '', 'Auf jeden Fall dabei: '), (view.picked || []).join(' · '));
}
const headcount = (x) => x.players.length;

// Board: 6 Kategorien mit je 4 Feldern. Am Handy liegt es quer gedreht.
function drawBoard(old) {
  const b = $('board'), key = `${view.board}|${view.cats.map((c) => c.name)}`;
  if (b.dataset.key !== key) {
    b.dataset.key = key;
    b.replaceChildren(...view.cats.map((c, col) => {
      const d = el('div', 'col');
      const head = el('h3', c.all ? 'cat alle' : 'cat'), worth = (row) => baseWorth(c, row) * (view.board + 1);
      head.append(el('span', 'ico', c.icon), el('span', '', c.name));
      if (c.all) head.append(el('small', '', 'Alle spielen mit'));
      else if (c.von) head.append(el('small', '', `von ${c.von}`));
      d.append(head, ...VALUES.map((_, row) => {
        const t = el('button', 'tile', String(worth(row)));
        t.type = 'button';
        t.dataset.key = `${col}-${row}`;
        t.setAttribute('aria-label', `${c.name}, ${worth(row)} Punkte`);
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
  if (!c?.all) dropField();
  if (!c) { hushTune(); card.hidden = true; document.activeElement === $('answer') && $('answer').blur(); return; }
  const fresh = card.hidden || old?.qid !== view.qid, v0 = view.qid;
  card.hidden = false;
  if (fresh) {
    $('cardCat').textContent = c.cat;
    $('cardValue').textContent = c.value;
    $('cardQ').textContent = c.q;
    $('cardBig').hidden = !c.big;
    $('cardBig').textContent = c.big;
    $('cardBig').classList.toggle('letters', /[A-Z]/.test(c.big));
    $('cardImg').hidden = !c.img;
    if (c.img) { $('cardImg').src = c.img; $('cardImg').alt = c.img.includes('flaggen') ? 'Gesuchte Flagge' : c.img.includes('bilder/') ? 'Gesuchter Umriss' : c.img.includes('mc/') ? 'Bild aus Minecraft' : 'Bild zur Frage'; }
    // Umrisse, Mobs und selbst verlinkte Bilder ganz zeigen, Nahaufnahmen und Biome als Foto
    const ganz = !!c.img && /bilder\/|mc\/mob|^https:/.test(c.img);
    $('cardImg').classList.toggle('photo', !!c.img && !ganz && !c.img.includes('flaggen'));
    $('cardImg').classList.toggle('umriss', ganz);
    card.classList.toggle('backen', !!c.fx?.backen);
    $('rezept').hidden = !c.fx?.rezept && !c.fx?.backen;
    $('rezept').replaceChildren(...(c.fx?.rezept ? [werkbank(c.fx)] : c.fx?.backen ? [rezeptkarte(c.fx.backen)] : []));
    $('tune').hidden = !c.fx?.melodie;
    hushTune();
    if (c.fx?.melodie) setTimeout(() => { if (view?.qid === v0 && view.cur) playTune(); }, 700);
    flyIn(card, c);
    play('pick');
  }

  const phaseKey = `${view.phase}|${c.who}|${c.round}`, oldKey = old?.cur && old.qid === view.qid ? `${old.phase}|${old.cur.who}|${old.cur.round}` : '';
  const changed = fresh || phaseKey !== oldKey;
  total = { answer: c.steal ? TIMES.steal : TIMES.answer, buzz: TIMES.buzz, reveal: c.all ? c.time : TIMES.reveal, alle: c.time }[view.phase] || 1;
  card.dataset.phase = view.phase;
  card.classList.toggle('alle', !!c.all);
  card.dataset.kind = c.kind || '';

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

  if (c.all) drawAll(old, changed);
  else { $('feld').hidden = $('abgeben').hidden = $('fertig').hidden = true; }

  // Bisherige Versuche
  if (!c.all) $('tries').replaceChildren(...c.tries.map((t) => {
    const p = view.players.find((x) => x.id === t.who), li = el('li', `try c${p?.color ?? 0} ${t.ok ? 'ok' : 'no'}`);
    li.append(el('b', '', p?.name ?? 'Jemand'), el('span', '', t.text ? `„${t.text}“` : t.steal ? 'gebuzzert, aber keine Antwort' : 'keine Antwort'), el('em', '', t.delta ? `${t.delta > 0 ? '+' : '−'}${Math.abs(t.delta)}` : '±0'));
    return li;
  }));
  const before = old?.cur && old.qid === view.qid ? old.cur.tries.length : 0;
  if (!c.all && c.tries.length > before) {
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
    if (c.fx?.ergebnis && changed) werkbankFertig($('rezept'), c.fx.ergebnis);
    if (c.full && changed) { $('cardImg').src = c.full; animate($('cardImg'), [{ transform: 'scale(2.4)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
    $('solution').textContent = c.solution;
    $('note').textContent = c.note;
    $('next').hidden = !game;
    hushTune();
    if (changed) {
      animate($('solution'), [{ transform: 'scale(.4) rotate(-6deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480 });
      $('answer').blur();
      if (!c.all && !c.tries.some((t) => t.ok)) play('tick');
    }
  }
}

const playTune = () => {
  hushTune();
  if (isMuted()) return toast('Dein Ton ist aus. Schalte ihn oben am Lautsprecher ein.');
  hushTune = melody(view.cur.fx.melodie, view.cur.fx.bpm);
};
$('tune').onclick = playTune;

// ---- Mitmach-Runden: Alle haben das Eingabefeld gleichzeitig auf dem Schirm.

function dropField() {
  if (!field) return;
  field.stop?.();
  field = null;
  fieldKey = '';
  $('feld').replaceChildren();
}

const colorOf = (id) => view.players.find((p) => p.id === id)?.color ?? 0;

function drawAll(old, changed) {
  const c = view.cur, open = view.phase === 'alle', done = c.done.includes(me), key = fieldId();
  const box = $('feld');
  if (open && !done && fieldKey !== key) {
    dropField();
    fieldKey = key;
    submitted = '';
    nopeSeen = c.nope?.[me]?.n || 0;
    const lie = store.get(sessionStorage, 'kd-luege');
    field = feld({ ...c, color: colorOf(me), solo: view.players.length === 1 }, { submit: () => sendField(true), left: () => deadline - performance.now(), face: FACES[colorOf(me)], own: lie?.qid === view.qid ? lie.text : '' });
    if (c.stage && old?.cur?.stage === 0) play('open');
    box.replaceChildren(field.node);
    if (field.focus) setTimeout(() => field?.focus?.(), 600);
    if (field.sound && isMuted()) toast('Dein Ton ist aus. Schalte ihn oben am Lautsprecher ein.');
  }
  // Der Host lehnt ab: echte Antwort als Lüge getippt oder für sich selbst gestimmt
  const nope = c.nope?.[me];
  if (open && field && (nope?.n || 0) > nopeSeen) {
    nopeSeen = nope.n;
    submitted = '';
    play('wrong');
    toast(nope.why === 'wahr' ? 'Das ist die echte Antwort! Denk dir eine Lüge aus.' : 'Das ist deine eigene Lüge. Nimm eine andere.');
  }
  const sent = done || submitted === key;
  box.hidden = open ? !field || (sent && !!field.self) : false;
  box.inert = sent;
  box.classList.toggle('zu', open && sent);
  $('abgeben').hidden = !open || sent || !field || !!field.self;
  $('fertig').hidden = !open;
  if (open) {
    const here = view.players.filter((p) => p.online || c.done.includes(p.id)), missing = here.filter((p) => !c.done.includes(p.id) && p.id !== me);
    $('fertig').replaceChildren(...here.map((p) => { const s = el('span', `face c${p.color}${c.done.includes(p.id) ? ' da' : ''}`, FACES[p.color]); s.title = p.name; return s; }),
      el('b', '', !sent ? (here.length > 1 ? 'Alle antworten gleichzeitig' : '') : missing.length ? `Abgegeben! Es fehl${missing.length > 1 ? 'en' : 't'} noch ${missing.map((p) => p.name).join(', ')}` : 'Abgegeben!'));
    if (old?.qid === view.qid && old.cur?.done && c.done.length > old.cur.done.length) play('join');
  }
  if (view.phase !== 'reveal') { $('tries').replaceChildren(); return; }
  if (!changed) return;
  dropField();
  const pic = loesung(c, colorOf, name, (id) => FACES[colorOf(id)]);
  box.hidden = !pic;
  box.inert = false;
  box.replaceChildren(...(pic ? [pic] : []));
  $('tries').replaceChildren(...c.tries.map((t, i) => {
    const li = el('li', `platz c${colorOf(t.who)}${t.delta > 0 ? ' ok' : t.delta < 0 ? ' no' : ''}${c.kind === 'gedanke' && i && t.key && t.key === c.tries[i - 1].key ? ' gleich' : ''}`), m = mini(c, t), who = el('div');
    who.append(el('b', '', name(t.who)), el('span', '', [t.text && ['gedanke', 'tee'].includes(c.kind) ? `„${t.text}“` : t.text, t.off].filter(Boolean).join(', ')));
    li.append(m || el('span', 'face', FACES[colorOf(t.who)]), who, el('em', '', t.delta ? `${t.delta > 0 ? '+' : '−'}${Math.abs(t.delta)}` : '±0'));
    animate(li, [{ transform: 'translateX(50px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 250 + (c.tries.length - i) * 130 });
    return li;
  }));
  const own = c.tries.find((t) => t.who === me);
  if (own?.delta < 0) { play('wrong'); buzzPhone(250); } else if (c.tries.some((t) => t.ok)) play('right');
  if (own?.ok) { const r = $('card').getBoundingClientRect(); confetti(r.left + 10, r.top + 20, 70); confetti(r.right - 10, r.top + 20, 70); }
}

function sendField(tapped) {
  if (view?.phase !== 'alle' || !field || submitted === fieldId()) return;
  const v = field.read();
  if (v === null || (tapped && field.full && !field.full())) {
    if (tapped) toast(field.full ? 'Tippe erst alle der Reihe nach an.' : 'Du hast noch nichts eingestellt. Keine Antwort kostet Punkte.');
    return;
  }
  submitted = fieldId();
  if (view.cur.kind === 'bluff' && !view.cur.stage) store.set(sessionStorage, 'kd-luege', { qid: view.qid, text: v });
  field.stop?.();
  document.activeElement?.blur?.();
  act({ t: 'alle', qid: view.qid, v });
  if (view?.phase === 'alle') drawAll(view, false);
}
$('abgeben').onclick = () => sendField(true);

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
    li.className = `player c${p.color}${active ? ' active' : ''}${p.online ? '' : ' away'}${view.cur?.tries.some((t) => t.who === p.id && (view.cur.all ? t.delta < 0 : !t.ok)) ? ' out' : ''}${view.phase === 'alle' && view.cur.done.includes(p.id) ? ' fertig' : ''}`;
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
  $('poolFinal').hidden = !game;
  $('bestInfo').hidden = true;
  besteNachSpiel();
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
for (const e of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown']) addEventListener(e, unlock, { capture: true, passive: true });
// Ton schläft (z. B. nach App-Wechsel): Hinweis, die nächste Berührung holt ihn nach.
let blockedSaid = -Infinity;
onBlocked(() => {
  if (performance.now() - blockedSaid < 15000) return;
  blockedSaid = performance.now();
  toast('🔊 Tipp einmal auf den Bildschirm, dann kommt der Ton.');
});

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
  if (sec === 0 && view.phase === 'alle') sendField(false);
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
  $('hostLast').hidden = !src?.tries.length || src.all;
  if (src?.tries.length && !src.all) {
    $('hostLastTitle').textContent = view.cur ? 'Bewertung ändern' : 'Letzte Bewertung ändern';
    $('hostTries').replaceChildren(...src.tries.map((t, i) => {
      const li = el('li'), b = el('button', 'btn small alt', t.ok ? 'Doch falsch' : 'Doch richtig');
      b.type = 'button';
      b.onclick = () => game.overrule(i);
      li.append(el('span', '', `${name(t.who)}: ${t.text ? `„${t.text}“` : 'keine Antwort'}`), b);
      return li;
    }));
  }
  $('hostSkip').textContent = { board: 'Nächsten Spieler dranlassen', answer: 'Frage auflösen', buzz: 'Frage auflösen', alle: view.cur?.kind === 'bluff' && !view.cur.stage ? 'Zur Abstimmung' : 'Jetzt auswerten', reveal: 'Weiter' }[view.phase] || 'Überspringen';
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

// ---------------------------------------------------------------- Bestenliste

const WOCHE = 7 * 24 * 60 * 60 * 1000;
let besteTab = 'immer';
let besteDaten = { liste: [], netz: false };
const datum = (t) => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: '2-digit' });

async function besteLaden() {
  besteDaten = await ladeBestenliste();
  besteDaten.liste.sort((a, b) => b.punkte - a.punkte);
  const top = besteDaten.liste[0];
  $('besteHome').querySelector('.sub').textContent = top ? `Rekord: ${points(top.punkte)} · ${top.name}` : 'Noch leer. Hol dir Platz 1!';
  return besteDaten;
}

function drawBeste() {
  const liste = besteDaten.liste.filter((e) => besteTab === 'immer' || Date.now() - e.zeit < WOCHE).slice(0, 25);
  $('besteNet').textContent = besteDaten.netz ? 'Für alle gleich. Gespeichert wird am Ende jedes Spiels.' : online() ? 'Gerade kein Netz. Du siehst die Liste von diesem Gerät.' : 'Gespeichert auf diesem Gerät.';
  [...$('besteTabs').children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === besteTab)));
  $('besteListe').replaceChildren(...(liste.length ? liste.map((e, i) => {
    const li = el('li', i < 3 ? `top t${i}` : '');
    li.append(el('span', 'place', i < 3 ? ['🥇', '🥈', '🥉'][i] : `${i + 1}.`), el('b', '', e.name), el('small', '', `${datum(e.zeit)} · ${e.spieler === 1 ? 'solo' : `${e.spieler} Spieler`}`), el('output', '', points(e.punkte)));
    return li;
  }) : [el('li', 'leer', besteTab === 'woche' ? 'Diese Woche hat noch niemand gespielt.' : 'Noch keine Einträge. Spiel eine Runde zu Ende!')]));
}
for (const [t, text] of [['immer', 'Alle Zeiten'], ['woche', 'Diese Woche']]) {
  const b = el('button', '', text);
  b.type = 'button';
  b.dataset.t = t;
  b.onclick = () => { besteTab = t; drawBeste(); };
  $('besteTabs').append(b);
}
$('besteHome').onclick = async () => {
  drawBeste();
  $('beste').showModal();
  await besteLaden();
  drawBeste();
};
besteLaden().catch(() => {});

// Am Spielende: Der Host trägt alle ein, danach schaut jedes Gerät, wer es in die Top 25 geschafft hat.
const spielKennung = () => `${(room?.code || 'solo').replace(/[^A-Z0-9]/gi, '')}${view.started || 0}`;
async function besteNachSpiel() {
  const kennung = spielKennung();
  if (!view.started) return;
  if (game) {
    const eintraege = view.players.filter((p) => p.score > 0).map((p) => ({ id: `${kennung}${p.id}`, name: p.name, punkte: p.score, spieler: view.players.length, zeit: Date.now() }));
    if (eintraege.length) await eintragen(eintraege).catch(() => {});
  } else await new Promise((r) => setTimeout(r, 2500));
  const { liste } = await besteLaden();
  const drin = liste.slice(0, 25).map((e, i) => ({ ...e, platz: i + 1 })).filter((e) => e.id?.startsWith(kennung) || (game && !online() && view.players.some((p) => `${kennung}${p.id}` === e.id)));
  if (!drin.length || view?.phase !== 'final') return;
  const bester = drin[0];
  $('bestInfo').hidden = false;
  $('bestInfo').textContent = bester.platz === 1 ? `🏆 Neuer Rekord! ${bester.name} steht auf Platz 1 der Bestenliste.` : `🏆 ${drin.map((e) => `${e.name} auf Platz ${e.platz}`).join(', ')} der Bestenliste.`;
  animate($('bestInfo'), [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.2,.9,.25,1.3)' });
  if (bester.platz === 1) confetti(innerWidth / 2, innerHeight * 0.3, 120);
}

// ---------------------------------------------------------------- Kleinkram

// Bildschirmtastatur: Spielfläche an den sichtbaren Rest über der Tastatur
// heften, damit Frage und Antwortfeld immer zu sehen sind. iPad/iPhone schieben
// die Seite beim Tippen hin und her, statt sie kleiner zu machen. Darum hier
// nicht dagegen scrollen, sondern mitgehen.
const vv = window.visualViewport;
const typingIn = () => { const a = document.activeElement; return a && a.closest?.('#card') && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !['range', 'button', 'checkbox', 'radio'].includes(a.type) ? a : null; };
function keepInView() {
  const a = typingIn(), card = $('card');
  if (!a || card.hidden) return;
  const r = a.getBoundingClientRect(), box = card.getBoundingClientRect(), clock = 44;
  if (r.bottom > box.bottom - clock) card.scrollTop += r.bottom - box.bottom + clock + 8;
  else if (r.top < box.top) card.scrollTop -= box.top - r.top + 8;
}
function fit() {
  if (!vv) return;
  const typing = !!typingIn(), root = document.documentElement;
  const kb = typing && vv.height < root.clientHeight - 90;
  document.body.classList.toggle('kb', kb);
  document.body.classList.toggle('tight', typing && (kb || vv.height < 560));
  root.style.setProperty('--vvh', `${Math.round(vv.height)}px`);
  root.style.setProperty('--vvtop', `${kb ? Math.max(0, Math.round(vv.offsetTop)) : 0}px`);
  if (kb) requestAnimationFrame(keepInView);
  else if (view?.cur && !typing) scrollTo(0, 0);
}
if (vv) {
  vv.addEventListener('resize', fit);
  vv.addEventListener('scroll', fit);
  document.addEventListener('focusin', () => { fit(); setTimeout(fit, 350); setTimeout(fit, 800); });
  document.addEventListener('focusout', () => setTimeout(fit, 80));
  fit();
}
// Hinweise kommen dazu, Karte wächst: Feld trotzdem im Blick behalten.
setInterval(() => { if (document.body.classList.contains('kb')) keepInView(); }, 300);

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
