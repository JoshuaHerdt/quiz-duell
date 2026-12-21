// Minecraft und andere Spiele. Die Mitmach-Runden dazu stehen in mitmachen.js.
import { f, z, k } from './kurz.js';

const game = 'Welches Videospiel ist das?', bau = 'Was craftest du hier?', mob = 'Welcher Mob ist das?', biom = 'Welches Biom ist das?';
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
  // Bilder von minecraft.wiki
  k('mobs', 'Welcher Mob ist das?', '🐷', 'games',
    f(mob, 'Schnüffler|Sniffer|Schnueffler', 'Seit 2023 wieder da, aus uralten Eiern. Schnüffelt Samen aus, die sonst keiner findet.', { img: 'assets/mc/mob1.webp' }),
    f(mob, 'Gürteltier|Armadillo|Guerteltier', 'Rollt sich ein, wenn man rennt. Seine Hornschilde werden zu Wolfsrüstung.', { img: 'assets/mc/mob2.webp', no: ['Schildkröte'] }),
    f(mob, 'Zoglin', 'Ein Hoglin, der in die Oberwelt gelaufen ist. Danach greift er einfach alles an. Verständlich.', { img: 'assets/mc/mob3.webp', no: ['Hoglin', 'Schwein', 'Zombie Schwein'] }),
    f(mob, 'Illusionist|Illusioner', 'Steckt seit 2017 im Spiel, spawnt aber nie von selbst. Nur per Befehl. Ein echter Geheimtipp.', { img: 'assets/mc/mob4.webp', no: ['Magier', 'Evoker', 'Diener', 'Vindicator', 'Plünderer', 'Pillager', 'Hexe', 'Witch'] })),
  k('biome', 'Welches Biom ist das?', '🏞️', 'games',
    f(biom, 'Pilzland|Mushroom Fields|Pilzinsel|Pilzfeld|Pilzfelder|Pilzbiom', 'Hier spawnen keine Monster. Nur Mooshrooms. Bestes Grundstück der Welt.', { img: 'assets/mc/biom1.webp' }),
    f(biom, 'Eiszapfentundra|Ice Spikes|Eiszapfen|Eisspitzen|Eisstacheln', 'Packeis ohne Ende, sonst nichts. Ideal für Eisbahnen und schlechte Laune.', { img: 'assets/mc/biom2.webp', no: ['Verschneite Tundra', 'Snowy Plains', 'Eisberge'] }),
    f(biom, 'Basaltdeltas|Basalt Deltas|Basaltdelta|Basalt Delta', 'Das Nether-Biom, in dem man ständig runterfällt. Magmawürfel inklusive.', { img: 'assets/mc/biom3.webp', no: ['Seelensandtal', 'Soul Sand Valley'] }),
    f(biom, 'Blasser Garten|Pale Garden|Bleicher Garten|Blassgarten', 'Seit 2024 im Spiel. Nachts wachen hier die Knarze auf. Nicht hinschauen. Doch, genau hinschauen.', { img: 'assets/mc/biom4.webp', no: ['Dunkler Eichenwald', 'Dark Forest', 'Dunkelwald'] })),
  k('selten', 'Seltenes in Minecraft', '💎', 'games',
    f('Welchen Block lässt der Enderdrache nur ein einziges Mal pro Welt zurück?', 'Drachenei|Dragon Egg|Ei|Enderdrachenei|Drachen Ei', 'Und den meisten fällt es beim Abbauen sofort in die Leere. Klassiker.', { no: ['Elytra', 'Drachenkopf'] }),
    f('Welche Schaffarbe spawnt in Minecraft von selbst am seltensten?', 'Rosa|Pink|rosa Schaf|pinkes Schaf|pink sheep', 'Nur etwa 0,16 Prozent aller Schafe. Wer eins findet, baut ihm ein Gehege. Ehrensache.', { no: ['Braun', 'Schwarz', 'Grau', 'Hellgrau', 'Weiß'] }),
    f('Wie musst du einen Diener per Namensschild nennen, damit er alles und jeden angreift?', 'Johnny', 'Eine Anspielung auf „Here’s Johnny!“ aus Shining. Mit Axt. Natürlich.', { no: ['Toast', 'Dinnerbone', 'Grumm', 'jeb_'] }),
    z('Wie viel Prozent Chance hat ein Wither-Skelett ohne Plünderung, seinen Schädel fallen zu lassen?', 2.5, '2,5 Prozent', 'Für einen Wither brauchst du drei. Wir sehen uns in drei Stunden.', { tol: 0.4 })),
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
