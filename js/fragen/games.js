// Minecraft und andere Spiele. Die Mitmach-Runden dazu stehen in mitmachen.js.
import { f, z, k } from './kurz.js';

const game = 'Welches Videospiel ist das?', bau = 'Was craftest du hier?';
// Werkbank: drei Reihen, Punkt = leer. legende: Zeichen → [Emoji, Name]
const rezept = (reihen, legende, ergebnis) => ({ fx: { rezept: reihen, legende, ergebnis } });

export default [
  k('minecraft', 'Klötzchenkunde', '⛏️', 'games',
    f('Was baut man in Minecraft ganz am Anfang ab, mit bloßen Händen?', 'Holz|Baum|Bäume|Baumstamm|Holzstamm', 'Im echten Leben: zwei Wochen Krankenhaus.'),
    f('Wie heißt in Minecraft die heiße Dimension voller Lava?', 'Nether|der Nether|Hölle|Netherwelt', 'Wie dein Dachzimmer im Juli.', { no: ['End', 'Das Ende'] }),
    f('Wie heißt der Endboss von Minecraft?', 'Enderdrache|Ender Dragon|Enderdragon|der Enderdrache|Ender Drache', 'Und du hast ihn besiegt, indem du auf ein Bett geklickt hast. Respekt.', { no: ['Wither', 'Enderman', 'Warden'] }),
    z('Wie viele Obsidian-Blöcke braucht man mindestens für ein Netherportal?', 10, '10 Blöcke', 'Die vier Ecken sind nur für Leute mit zu viel Obsidian.')),
  k('werkbank', 'Ab an die Werkbank', '🪚', 'games',
    f(bau, 'Fackel|Fackeln|Torch', 'Und damit pflasterst du dann die ganze Höhle zu.', rezept(['...', '.k.', '.s.'], { k: ['⚫', 'Kohle'], s: ['🥢', 'Stock'] }, 'fackel.png')),
    f(bau, 'Bett|ein Bett|Bed', 'Im Nether reinlegen! Glaub mir. Vertrau mir einfach.', rezept(['...', 'www', 'bbb'], { w: ['🧶', 'Wolle'], b: ['🟫', 'Holzbretter'] }, 'bett.png')),
    f(bau, 'TNT|Dynamit|Sprengstoff|Bombe', 'Für das Haus vom besten Freund. War nur Spaß. War nicht nur Spaß.', rezept(['psp', 'sps', 'psp'], { p: ['🌑', 'Schwarzpulver'], s: ['🟨', 'Sand'] }, 'tnt.png')),
    f(bau, 'Kompass|Compass', 'Zeigt zum Startpunkt der Welt. Also nie dahin, wo du dein Haus gebaut hast.', { ...rezept(['.e.', 'ere', '.e.'], { e: ['⬜', 'Eisenbarren'], r: ['🔴', 'Redstone'] }, 'kompass.gif'), no: ['Uhr'] })),
  k('gameschlecht', 'Games, schlecht erklärt', '🕹️', 'games',
    f(`${game} „Alle erledigen Aufgaben. Einer erledigt Kollegen.“`, 'Among Us|Amongus', 'Rot ist verdächtig. Rot ist immer verdächtig.'),
    f(`${game} „Du klaust Autos, ignorierst rote Ampeln und wachst danach im Krankenhaus auf.“`, 'GTA|Grand Theft Auto|GTA 5|GTA V|GTA San Andreas|GTA Online|GTA 6', 'Und an der einen roten Ampel hältst du dann doch an. Aus Anstand.'),
    f(`${game} „Du baust jemandem ein Traumhaus und nimmst ihm dann die Leiter aus dem Pool.“`, 'Die Sims|Sims|Sims 4|The Sims|Sims 3|Sims 2', 'Wir haben es alle getan. Niemand wurde verurteilt.'),
    f(`${game} „Ein Waschbär gibt dir einen Kredit und du zahlst ihn mit Fischen und Obst zurück.“`, 'Animal Crossing|Animal Crossing New Horizons', 'Null Prozent Zinsen, keine Schufa. Tom Nook ist ein Ehrenmann.')),
  k('konsole', 'Konsolen-Opas', '🎮', 'games',
    f('Welche Firma baut die Switch?', 'Nintendo', 'Gegründet 1889, damals mit Spielkarten. Kein Update nötig.', { no: ['Sony', 'Microsoft'] }),
    f('Wie heißt Nintendos grauer Handheld von 1989?', 'Game Boy|Gameboy', 'Vier Batterien, kein Licht, kein Problem.', { no: ['Nintendo DS'] }),
    f('Bei welcher Konsole flogen beim Bowling reihenweise Fernbedienungen in den Fernseher?', 'Wii|Nintendo Wii|die Wii', 'Die Handschlaufe war kein Schmuck.', { no: ['Switch', 'Wii U'] }),
    f('Welche Firma baute die Dreamcast?', 'Sega', 'Ihre letzte Konsole. Der Igel musste danach bei Mario einziehen.', { no: ['Nintendo', 'Sony'] })),
];
