// Selbst gebaute Kategorien: Umwandeln fürs Spiel und der Baukasten im Hauptmenü.
import { ladeKategorien, speichereKategorie, loescheKategorie, myUid, online } from './cloud.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

export const STANDARD = [100, 200, 300, 500];
const EMOJIS = ['🎯', '😂', '🎬', '🎵', '⚽', '🍕', '🐶', '🌍', '🧪', '🎮', '💡', '🔥', '🏫', '❤️', '🤓', '🎉'];

let roh = [];

// Gespeicherter Datensatz → Kategorie wie die eingebauten
export function zuKategorie(r) {
  const fragen = (Array.isArray(r.fragen) ? r.fragen : Object.values(r.fragen || {})).filter((f) => f?.q && f?.a && Number.isFinite(f.p));
  if (fragen.length !== 4 || !r.name) return null;
  const sortiert = [...fragen].sort((a, b) => a.p - b.p);
  return {
    id: `u_${r.id}`, eigen: true, thema: 'user', name: String(r.name).slice(0, 30), icon: r.icon || '✏️',
    von: String(r.von || 'Anonym').slice(0, 14), uid: r.uid, offen: !!r.offen, zeit: r.zeit || 0,
    werte: sortiert.map((f) => Math.round(f.p)),
    items: sortiert.map((f) => ({
      q: f.q, a: String(f.a).split('|').map((x) => x.trim()).filter(Boolean),
      note: f.note || `Ausgedacht von ${r.von || 'jemandem'}.`, ...(f.img ? { img: f.img } : {}),
    })),
  };
}

export async function laden() {
  roh = await ladeKategorien();
  return roh.map(zuKategorie).filter(Boolean).sort((a, b) => b.zeit - a.zeit);
}

// ---------------------------------------------------------------- Baukasten

let bearbeitet = null; // ID der Kategorie, die gerade bearbeitet wird
let hooks = { toast: () => {}, gespeichert: () => {}, name: () => '' };

const meine = () => roh.filter((r) => r.uid === myUid() || r.offen).sort((a, b) => (b.zeit || 0) - (a.zeit || 0));

function frageFeld(i, f = {}) {
  const li = el('li', 'bFrage');
  const kopf = el('div', 'bKopf');
  const punkte = el('label', 'field punkte');
  const p = el('input'); Object.assign(p, { type: 'number', min: 50, max: 1000, step: 50, value: f.p ?? STANDARD[i], name: `p${i}`, inputMode: 'numeric' });
  punkte.append(el('span', '', 'Punkte'), p);
  const frage = el('label', 'field frage');
  const q = el('textarea'); Object.assign(q, { rows: 2, maxLength: 240, name: `q${i}`, placeholder: ['Leichte Frage zum Aufwärmen', 'Etwas schwerer', 'Jetzt wird’s knifflig', 'Nur Profis wissen das'][i], value: f.q || '' });
  frage.append(el('span', '', `Frage ${i + 1}`), q);
  kopf.append(punkte, frage);
  const [haupt, ...weitere] = String(f.a || '').split('|');
  const antwort = el('label', 'field');
  const a = el('input'); Object.assign(a, { type: 'text', maxLength: 80, name: `a${i}`, placeholder: 'Richtige Antwort', value: haupt || '', autocomplete: 'off' });
  antwort.append(el('span', '', 'Antwort'), a);
  const auch = el('label', 'field');
  const b = el('input'); Object.assign(b, { type: 'text', maxLength: 150, name: `b${i}`, placeholder: 'Gilt auch, mit Komma trennen (optional)', value: weitere.join(', '), autocomplete: 'off' });
  auch.append(el('span', '', 'Gilt auch'), b);
  const mehr = el('details', 'mehr');
  const sum = el('summary', '', 'Spruch und Bild (optional)');
  const spruch = el('label', 'field');
  const n = el('input'); Object.assign(n, { type: 'text', maxLength: 240, name: `n${i}`, placeholder: 'Wird bei der Auflösung gezeigt', value: f.note || '', autocomplete: 'off' });
  spruch.append(el('span', '', 'Spruch zur Auflösung'), n);
  const bild = el('label', 'field');
  const im = el('input'); Object.assign(im, { type: 'url', maxLength: 400, name: `i${i}`, placeholder: 'https://… Link zu einem Bild', value: f.img || '', autocomplete: 'off' });
  bild.append(el('span', '', 'Bild-Link'), im);
  mehr.append(sum, spruch, bild);
  mehr.open = !!(f.note || f.img);
  const zeile = el('div', 'bAntwort');
  zeile.append(antwort, auch);
  li.append(kopf, zeile, mehr);
  return li;
}

function zeigen(r = null) {
  bearbeitet = r?.id || null;
  $('bName').value = r?.name || '';
  $('bIcon').value = r?.icon || '🎯';
  const fragen = r ? (Array.isArray(r.fragen) ? r.fragen : Object.values(r.fragen || {})) : [];
  $('bFragen').replaceChildren(...STANDARD.map((_, i) => frageFeld(i, fragen[i])));
  $('bDel').hidden = !bearbeitet;
  $('bSave').textContent = bearbeitet ? 'Änderungen speichern' : 'Speichern und teilen';
  $('bStatus').textContent = '';
  liste();
}

function liste() {
  const m = meine();
  $('meineListe').replaceChildren(...(m.length ? m.map((r) => {
    const li = el('li'), b = el('button', r.id === bearbeitet ? 'aktiv' : '');
    b.type = 'button';
    b.append(el('span', 'ico', r.icon || '✏️'), el('b', '', r.name), el('small', '', r.offen ? 'nur auf diesem Gerät' : 'für alle sichtbar'));
    b.onclick = () => zeigen(r);
    li.append(b);
    return li;
  }) : [el('li', 'leer', 'Noch keine. Leg los!')]));
}

function einsammeln() {
  const f = $('bauenForm');
  const v = (n) => f.elements[n].value.trim();
  const name = v('bName') || $('bName').value.trim();
  const fehler = [];
  if (name.length < 2) fehler.push('Gib der Kategorie einen Namen.');
  const fragen = STANDARD.map((_, i) => {
    const q = v(`q${i}`), a = v(`a${i}`).replace(/\|/g, '/'), p = Math.round(Number(v(`p${i}`)));
    const auch = v(`b${i}`).split(',').map((x) => x.trim().replace(/\|/g, '/')).filter(Boolean);
    const note = v(`n${i}`), img = v(`i${i}`);
    if (q.length < 3) fehler.push(`Frage ${i + 1} fehlt noch.`);
    if (!a) fehler.push(`Bei Frage ${i + 1} fehlt die Antwort.`);
    if (!(p >= 50 && p <= 1000)) fehler.push(`Frage ${i + 1}: Punkte zwischen 50 und 1000.`);
    if (img && !/^https:\/\/\S+$/.test(img)) fehler.push(`Frage ${i + 1}: Der Bild-Link muss mit https:// anfangen.`);
    return { q, a: [a, ...auch].join('|').slice(0, 240), p, ...(note ? { note } : {}), ...(img ? { img } : {}) };
  });
  return { fehler, daten: { name: name.slice(0, 30), icon: [...($('bIcon').value.trim() || '🎯')].slice(0, 4).join(''), von: (hooks.name() || 'Anonym').slice(0, 14), fragen } };
}

export function initBauen(h) {
  hooks = { ...hooks, ...h };
  $('bEmojis').replaceChildren(...EMOJIS.map((e) => {
    const b = el('button', '', e);
    b.type = 'button';
    b.onclick = () => { $('bIcon').value = e; };
    return b;
  }));
  $('bauenNeu').onclick = () => zeigen();
  $('bauenForm').onsubmit = async (e) => {
    e.preventDefault();
    const { fehler, daten } = einsammeln();
    if (fehler.length) { $('bStatus').textContent = fehler[0]; $('bStatus').className = 'bStatus bad'; return; }
    $('bSave').disabled = true;
    $('bStatus').className = 'bStatus';
    $('bStatus').textContent = 'Speichere …';
    try {
      const r = await speichereKategorie({ ...daten, id: bearbeitet || undefined });
      await laden();
      bearbeitet = r.id;
      liste();
      $('bDel').hidden = false;
      $('bSave').textContent = 'Änderungen speichern';
      $('bStatus').className = 'bStatus good';
      $('bStatus').textContent = r.lokal
        ? (online() ? 'Kein Netz. Auf diesem Gerät gespeichert, geht später automatisch online.' : 'Gespeichert. Steht jetzt im Fragen-Pool unter „User erstellt“.')
        : 'Gespeichert! Alle finden sie jetzt im Fragen-Pool unter „User erstellt“.';
      hooks.gespeichert(`u_${r.id}`);
    } catch (err) {
      $('bStatus').className = 'bStatus bad';
      $('bStatus').textContent = `Hat nicht geklappt: ${err.message}`;
    } finally {
      $('bSave').disabled = false;
    }
  };
  $('bDel').onclick = async () => {
    if (!bearbeitet || !confirm('Diese Kategorie für alle löschen?')) return;
    try {
      await loescheKategorie(bearbeitet);
      await laden();
      hooks.gespeichert(null);
      zeigen();
      hooks.toast('Kategorie gelöscht.');
    } catch (err) { hooks.toast(`Löschen ging nicht: ${err.message}`); }
  };
}

export function oeffneBauen() {
  if (!bearbeitet) zeigen(); else liste();
  $('bauen').showModal();
  $('bauen').querySelector('.bauenBody').scrollTop = 0;
}
