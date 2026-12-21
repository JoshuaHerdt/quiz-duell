// Gemeinsamer Speicher im Netz (Firebase Realtime Database, ohne SDK über REST).
// Eigene Kategorien und die Bestenliste liegen dort für alle. Fehlt die Verbindung
// oder ist Firebase noch nicht eingerichtet, läuft alles nur auf diesem Gerät weiter.

import zugang from './firebase.js';

// Zum Testen lässt sich der Zugang im Browser überschreiben (localStorage kd-firebase).
const test = (() => { try { return JSON.parse(localStorage.getItem('kd-firebase')); } catch { return null; } })();
export const FIREBASE = { db: String(test?.db || zugang.db || '').trim(), key: String(test?.key || zugang.key || '').trim() };

export const online = () => !!(FIREBASE.db && FIREBASE.key);

const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* voll */ } };

// ---- Anonyme Anmeldung: Jedes Gerät bekommt eine feste Kennung, damit nur du deine Kategorien ändern kannst.
let session = get('kd-uid');
let pending = null;

async function login() {
  if (session?.token && session.until > Date.now() + 60_000) return session;
  if (pending) return pending;
  pending = (async () => {
    let r;
    if (session?.refresh) {
      r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE.key}`, {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(session.refresh)}`,
      });
      if (r.ok) { const j = await r.json(); session = { uid: j.user_id, token: j.id_token, refresh: j.refresh_token, until: Date.now() + j.expires_in * 1000 }; }
    }
    if (!r?.ok) {
      r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE.key}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }),
      });
      if (!r.ok) throw new Error('Anmeldung bei Firebase ging nicht.');
      const j = await r.json();
      session = { uid: j.localId, token: j.idToken, refresh: j.refreshToken, until: Date.now() + j.expiresIn * 1000 };
    }
    set('kd-uid', session);
    return session;
  })();
  try { return await pending; } finally { pending = null; }
}

export const myUid = () => session?.uid || get('kd-uid')?.uid || 'lokal';

const url = (path, q = '') => `${FIREBASE.db.replace(/\/$/, '')}/${path}.json${q}`;

async function call(method, path, body) {
  const s = await login();
  const r = await fetch(url(path, `?auth=${s.token}`), { method, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) throw new Error(`Firebase sagt ${r.status}`);
  return r.json();
}

async function read(path, q = '') {
  const r = await fetch(url(path, q), { cache: 'no-store' });
  if (!r.ok) throw new Error(`Firebase sagt ${r.status}`);
  return r.json();
}

const newId = () => Date.now().toString(36) + Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => (b % 36).toString(36)).join('');

// ---- Eigene Kategorien

// Lokale Kopie: Damit Kategorien auch ohne Netz da sind und eigene Entwürfe nicht verloren gehen.
const lokal = () => get('kd-eigene') || {};

export async function ladeKategorien() {
  let liste = lokal();
  if (online()) {
    try {
      const netz = (await read('kategorien')) || {};
      // Eigene, die noch nicht hochgeladen sind, bleiben; alles andere kommt aus dem Netz.
      const offen = Object.fromEntries(Object.entries(liste).filter(([, k]) => k.offen));
      liste = { ...netz, ...offen };
      set('kd-eigene', liste);
    } catch { /* offline: lokale Kopie */ }
  }
  return Object.entries(liste).map(([id, k]) => ({ ...k, id }));
}

export async function speichereKategorie(k) {
  const id = k.id || newId();
  const daten = { ...k, uid: online() ? (await login()).uid : myUid(), zeit: Date.now() };
  delete daten.id; delete daten.offen;
  const liste = lokal();
  try {
    if (!online()) throw new Error('lokal');
    await call('PUT', `kategorien/${id}`, daten);
    liste[id] = daten;
  } catch (e) {
    liste[id] = { ...daten, offen: true };
    set('kd-eigene', liste);
    return { id, lokal: true, fehler: online() ? e.message : '' };
  }
  set('kd-eigene', liste);
  return { id, lokal: false };
}

export async function loescheKategorie(id) {
  const liste = lokal();
  if (online() && !liste[id]?.offen) await call('DELETE', `kategorien/${id}`);
  delete liste[id];
  set('kd-eigene', liste);
}

// Nicht hochgeladene Kategorien nachschieben, sobald Netz da ist
export async function nachladen() {
  if (!online()) return 0;
  const liste = lokal();
  let n = 0;
  for (const [id, k] of Object.entries(liste)) {
    if (!k.offen) continue;
    try { const { offen, ...daten } = k; await call('PUT', `kategorien/${id}`, { ...daten, uid: (await login()).uid }); liste[id] = { ...daten, uid: session.uid }; n++; } catch { /* später */ }
  }
  set('kd-eigene', liste);
  return n;
}

// ---- Bestenliste

export async function ladeBestenliste() {
  const lokalListe = get('kd-best') || [];
  if (!online()) return { liste: lokalListe, netz: false };
  try {
    const netz = (await read('bestenliste', '?orderBy="punkte"&limitToLast=100')) || {};
    return { liste: Object.entries(netz).map(([id, e]) => ({ ...e, id })), netz: true };
  } catch {
    return { liste: lokalListe, netz: false };
  }
}

// Ein Eintrag pro Spieler und Spiel. Die ID verhindert doppelte Einträge.
export async function eintragen(eintraege) {
  const lokalListe = get('kd-best') || [];
  for (const e of eintraege) if (!lokalListe.some((x) => x.id === e.id)) lokalListe.push(e);
  lokalListe.sort((a, b) => b.punkte - a.punkte);
  set('kd-best', lokalListe.slice(0, 100));
  if (!online()) return;
  const uid = (await login()).uid;
  await Promise.all(eintraege.map(({ id, ...e }) => call('PUT', `bestenliste/${id}`, { ...e, uid }).catch(() => {})));
}
