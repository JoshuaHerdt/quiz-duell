// Alle Kategorien. Die Fragen liegen nach Themen sortiert in js/fragen/.
// Reihenfolge in jeder Kategorie: 100, 200, 300, 500 Punkte.
//
//   q     Fragetext
//   a     akzeptierte Antworten, die erste wird bei der Auflösung angezeigt
//   no    Antworten, die trotz Ähnlichkeit falsch sind
//   num   Zahlenantwort (tol = erlaubte Abweichung), show = angezeigte Auflösung
//   all   Stichwortgruppen: aus jeder Gruppe muss ein Wort vorkommen
//   big   großer Text (Emojis, Buchstabensalat), img = Bild, full = Bild zur Auflösung
//   fx    { melodie, bpm } spielt eine Melodie, { rezept, legende } zeigt eine Werkbank
//   note  Spruch zur Auflösung
//
// Mitmach-Kategorien (all: true) sind in js/fragen/mitmachen.js erklärt, gestaffelte (stufen: true) in js/fragen/helena.js.

import basis from './fragen/basis.js';
import mitmachen from './fragen/mitmachen.js';
import runde from './fragen/runde.js';
import bild from './fragen/bild.js';
import wort from './fragen/wort.js';
import pop from './fragen/pop.js';
import natur from './fragen/natur.js';
import welt from './fragen/welt.js';
import alltag from './fragen/alltag.js';
import sport from './fragen/sport.js';
import games from './fragen/games.js';
import helena from './fragen/helena.js';
import familie, { FEST_SPIEL } from './fragen/familie.js';
import schwer from './fragen/schwer.js';

export { FEST_SPIEL };

export const THEMEN = {
  familie: '🎄 Familien-Weihnacht', helena: 'Helena´s Vorschläge', alle: 'Alle spielen mit', bild: 'Bild und Ton', wort: 'Rätsel und Wörter', pop: 'Film und Musik', games: 'Gaming',
  natur: 'Natur und Technik', welt: 'Welt und Geschichte', alltag: 'Essen und Alltag', sport: 'Sport und Tanz',
};

const THEMA = {
  nah: 'bild', flaggen: 'bild', emoji: 'bild', kohle: 'alltag', tiere: 'natur', labor: 'natur', all: 'natur', erdkunde: 'welt', denken: 'wort',
  sprichwort: 'wort', promis: 'welt', mampf: 'alltag', deutschland: 'welt', zeitreise: 'welt', marken: 'alltag', koerper: 'natur', zocken: 'games',
  mukke: 'pop', maerchen: 'wort', sport: 'sport', salat: 'wort', amt: 'wort', babys: 'natur', mathe: 'wort', glotze: 'pop',
};

// 300 und 500 Punkte kommen aus schwer.js: Dort braucht man echtes Fachwissen.
const hart = (c) => (schwer[c.id] ? { ...c, items: [...c.items.slice(0, 2), ...schwer[c.id]] } : c);

export const CATEGORIES = [
  ...familie, ...helena, ...runde,
  ...mitmachen.map((c) => (['bauen', 'release'].includes(c.id) ? { ...c, auch: 'games' } : c.id === 'autoland' ? { ...c, auch: 'familie' } : c)), ...basis.map((c) => ({ ...c, thema: THEMA[c.id] })), ...bild, ...wort, ...pop, ...games, ...natur, ...welt, ...alltag, ...sport,
].map(hart);
