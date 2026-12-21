// Die schweren Felder: 300 und 500 Punkte jeder Textkategorie.
// Ab hier reicht Allgemeinwissen nicht mehr. Wer sich mit dem Thema auskennt,
// weiß es trotzdem. Ersetzt in questions.js die Felder 3 und 4 der Kategorie.
import { f, z } from './kurz.js';

const img = (x) => ({ img: `assets/${x}.svg` });
const ton = (melodie, bpm) => ({ fx: { melodie, bpm } });
const rezept = (reihen, legende, ergebnis) => ({ fx: { rezept: reihen, legende, ergebnis } });
const land = 'Zu welchem Land gehört diese Flagge?', umriss = 'Welches Land ist das?', auto = 'Welche Automarke ist das?', lied = 'Welches Stück hörst du?';
const film = 'Welcher Film ist das?', serie = 'Welche Serie ist das?', wort = 'Welches Wort ist gemeint?', bau = 'Was craftest du hier?';
const maerchen = 'Welches Märchen?', beruf = 'Welcher Beruf ist das?', spiel = 'Welches Spiel ist das?', game = 'Welches Videospiel ist das?', sport = 'Welche Sportart ist gemeint?';
const sprich = 'Welches Sprichwort ist gemeint?', salat = 'Bring die Buchstaben in Ordnung.', stadt = 'Für welche Stadt steht dieses Kennzeichen?';

export default {
  // ---- Bild und Ton
  // In Blender gerendert, Gesamtansicht kommt bei der Auflösung
  nah: [
    { q: 'Was ist das, nur viel zu nah?', img: 'assets/n5.webp', full: 'assets/n5x.webp', a: ['Reißverschluss', 'Reissverschluss', 'Reißverschluß', 'Zipper', 'Zip', 'Reisverschluss', 'Reißverschlusszähne'], no: ['Kette', 'Fahrradkette', 'Uhrenarmband', 'Armband'], note: 'Gut 110 Jahre alt und klemmt trotzdem jedes Mal an der Jacke.' },
    { q: 'Was ist das, nur viel zu nah?', img: 'assets/n6.webp', full: 'assets/n6x.webp', a: ['Kronkorken', 'Kronenkorken', 'Flaschendeckel', 'Kronkorkendeckel', 'Kronkorken einer Flasche', 'Bottle Cap'], no: ['Muffinform', 'Wackelpudding', 'Tortenform', 'Deckel von einem Glas'], note: 'Genau 21 Zacken. Seit 1892. Niemand hat je nachgezählt, außer dir jetzt gleich.' },
  ],
  flaggen: [
    f(land, 'Bhutan|Druk Yul', 'Der Drache hält Juwelen in den Krallen. Du hältst gerade nur Punkte.', img('flaggen/f4')),
    f(land, 'Eswatini|Swasiland|Swaziland|Esuatini', 'Hieß bis 2018 Swasiland. Schild und Speere sind echt, die Quasten auch.', { ...img('flaggen/f13'), no: ['Südafrika', 'Lesotho'] }),
  ],
  fahnen: [
    f(land, 'Mauritius', 'Vier Streifen, sonst nichts. Der Dodo hätte sich mehr Mühe gegeben.', { ...img('flaggen/f14'), no: ['Gabun', 'Seychellen'] }),
    f(land, 'Kiribati', 'Hier fängt jedes neue Jahr der Welt als Erstes an. Die Sonne geht auf der Flagge also zu Recht auf.', { ...img('flaggen/f15'), no: ['Tuvalu', 'Fidschi'] }),
  ],
  stoff: [
    f(land, 'Kirgisistan|Kirgistan|Kirgisien|Kyrgyzstan', 'In der Mitte sieht man das Dach einer Jurte von innen. Kein Tennisball.', img('flaggen/f12')),
    f(land, 'Turkmenistan', 'Links hängt ein Teppich. Fünf Teppichmuster für fünf Stämme. Wer braucht schon Platz.', { ...img('flaggen/f16'), no: ['Usbekistan', 'Pakistan', 'Türkei'] }),
  ],
  umriss: [
    f(umriss, 'Ungarn|Hungary|Magyarország', 'Sieht aus wie ein Gulaschtopf von oben. Zufall? Bestimmt.', { ...img('bilder/u9'), no: ['Rumänien', 'Österreich'] }),
    f(umriss, 'Laos', 'Das einzige Binnenland Südostasiens. Strand gibt es also nur am Mekong.', { ...img('bilder/u10'), no: ['Vietnam', 'Kambodscha', 'Thailand'] }),
  ],
  schatten: [
    f(umriss, 'Tschechien|Tschechische Republik|Czechia|Czech Republic|Tschechei', 'Von oben ein Bierdeckel mit Beule. Passt.', { ...img('bilder/u11'), no: ['Slowakei'] }),
    f(umriss, 'Paraguay', 'Zwei Hälften, ein Fluss dazwischen, kein Meer drumherum.', { ...img('bilder/u12'), no: ['Uruguay', 'Bolivien'] }),
  ],
  logos: [
    f('Welche Firma hat dieses Logo?', 'Lufthansa|Deutsche Lufthansa', 'Der Kranich fliegt seit 1918. Pünktlich war er da noch.', { ...img('bilder/l9'), no: ['Condor', 'Air Berlin'] }),
    f('Welcher Konzern hat dieses Logo?', 'Unilever', 'Das U besteht aus über 20 kleinen Bildchen: Eis, Haare, Hände, Löffel. Wer zählt nach?', { ...img('bilder/l10'), no: ['Nestlé', 'Procter & Gamble'] }),
  ],
  blech: [
    f(auto, 'Subaru', 'Sechs Sterne: das Siebengestirn. Einer ist im Logo verloren gegangen.', { ...img('bilder/l11'), no: ['Mitsubishi', 'Mazda'] }),
    f(auto, 'Polestar', 'Die E-Auto-Marke von Volvo. Der Polarstern zeigt nach Norden, also nach Schweden.', { ...img('bilder/l12'), no: ['Volvo', 'Tesla'] }),
  ],
  dudel: [
    f(lied, 'Türkischer Marsch|Rondo alla Turca|Alla Turca|Rondo Alla Turca Mozart', 'Mozart. Klingt nach Türkei, ist aber aus Wien. Wie Döner.', { ...ton('B4:.5 A4:.5 G#4:.5 A4:.5 C5:2 D5:.5 C5:.5 B4:.5 C5:.5 E5:2 F5:.5 E5:.5 D#5:.5 E5:.5 B5:.5 A5:.5 G#5:.5 A5:.5 B5:.5 A5:.5 G#5:.5 A5:.5 C6:2', 230), no: ['Für Elise'] }),
    f(lied, 'Frühling|Der Frühling|Vier Jahreszeiten|Die vier Jahreszeiten|La Primavera|Spring|Vivaldi', 'Vivaldi, 1725. Seitdem läuft das in jeder Warteschleife.', ton('E5:1 G#5:1 G#5:1 G#5:1 F#5:.5 E5:.5 B5:3 B5:.5 A5:.5 G#5:1 G#5:1 G#5:1 F#5:.5 E5:.5 B5:3', 180)),
  ],
  ohrwurm: [
    f(lied, 'In der Halle des Bergkönigs|Halle des Bergkönigs|Peer Gynt|In the Hall of the Mountain King|Bergkönig', 'Grieg. Fängt leise an und endet, als würden Trolle die Bude abreißen.', ton('B3:1 C#4:1 D4:1 E4:1 F#4:1 D4:1 F#4:2 F4:1 C#4:1 F4:2 E4:1 C4:1 E4:2 B3:1 C#4:1 D4:1 E4:1 F#4:1 D4:1 F#4:1 B4:1 A4:1 F#4:1 D4:1 F#4:1 A4:4', 200)),
    f('Von welchem Komponisten ist das?', 'Bach|Johann Sebastian Bach|J. S. Bach|JS Bach', 'Toccata und Fuge d-Moll. Jede Gruselfilm-Orgel der Welt schuldet ihm Geld.', { ...ton('A5:.25 G5:.25 A5:2.5 R:.5 G5:.25 F5:.25 E5:.25 D5:.25 C#5:1 D5:3', 70), no: ['Beethoven', 'Mozart', 'Händel'] }),
  ],
  emoji: [
    f(film, 'Shutter Island', 'Scorsese und DiCaprio. Danach traut man keinem Leuchtturm mehr.', { big: '🏝️🔒🧠🌀' }),
    f(film, 'Der Pate|The Godfather|Pate|Der Pate 1', 'Ein Angebot, das man nicht ablehnen kann. Das Pferd konnte es auch nicht.', { big: '🐴🛏️😱🍊' }),
  ],
  emojiserie: [
    f(serie, 'Lost', 'Sechs Staffeln, eine Insel, null Antworten. Die Zahlen: 4, 8, 15, 16, 23, 42.', { big: '✈️💥🏝️🔢' }),
    f(serie, 'Dark', 'Deutsche Netflix-Serie. Wer da ohne Stammbaum durchblickt, lügt.', { big: '🕳️⏳🌲🔁', no: ['The Dark Knight', 'Dark Knight', 'Dark Souls'] }),
  ],
  emojiwort: [
    f(wort, 'Löwenzahn|Loewenzahn', 'Und aus dem Zahn wird später eine Pusteblume.', { big: '🦁➕🦷' }),
    f(wort, 'Fingerhut', 'Schützt beim Nähen den Finger. Als Pflanze ist er giftig. Doppelt lustig.', { big: '👆➕🎩', no: ['Fingerhutt'] }),
  ],
  werkbank: [
    f(bau, 'Kolben|Piston|Klebriger Kolben', 'Damit baust du Türen, die nie funktionieren werden.', rezept(['bbb', 'cec', 'crc'], { b: ['🟫', 'Holzbretter'], c: ['🪨', 'Bruchstein'], e: ['⬜', 'Eisenbarren'], r: ['🔴', 'Redstone'] }, 'kolben.png')),
    f(bau, 'Beobachter|Observer', 'Starrt dich an und meldet jede Bewegung. Wie deine Nachbarin.', { ...rezept(['ccc', 'rrq', 'ccc'], { c: ['🪨', 'Bruchstein'], r: ['🔴', 'Redstone'], q: ['🤍', 'Netherquarz'] }, 'beobachter.png'), no: ['Spender', 'Werfer', 'Kolben'] }),
  ],
  salat: [
    f(`${salat} Tipp: Leuchtet, wenn man nachts reinschaut.`, 'Kühlschrank|Kuehlschrank|Kühlschränke', 'Und drin ist trotzdem nichts.', { big: 'KLANKS HÜRCH' }),
    f(`${salat} Tipp: Wird vergessen, sobald es aufhört.`, 'Regenschirm|Schirm', 'Steht danach jahrelang im Fundbüro und wartet.', { big: 'SCHMIER GERN' }),
  ],
  kennzeichen: [
    f(stadt, 'Garmisch-Partenkirchen|Garmisch|Partenkirchen|Garmisch Partenkirchen', 'Ein Ort, zwei Namen, einmal Zugspitze.', { big: 'GAP', no: ['Göppingen'] }),
    f(stadt, 'Nordhorn|Grafschaft Bentheim|Landkreis Grafschaft Bentheim', 'Ganz im Westen von Niedersachsen. Noch ein Schritt und du bist in Holland.', { big: 'NOH', no: ['Nordhausen', 'Northeim'] }),
  ],

  // ---- Basis
  kohle: [
    f('Wie heißt die Währung von Polen?', 'Złoty|Zloty|Sloty|Zlotys|Polnischer Zloty', 'Heißt übersetzt „golden“. Ist es nicht.', { no: ['Euro', 'Rubel', 'Krone'] }),
    f('Welches Land machte 2021 als erstes Land der Welt Bitcoin zum offiziellen Zahlungsmittel?', 'El Salvador|Salvador', 'Bezahlt wird dort trotzdem meistens mit US-Dollar.', { no: ['Venezuela', 'Zentralafrikanische Republik'] }),
  ],
  tiere: [
    f('Welche Farbe hat das Blut eines Oktopus?', 'Blau|blaues|bläulich|blaeulich', 'Kupfer statt Eisen im Blut. Echter Adel also.', { no: ['Grün', 'Rot', 'Lila'] }),
    f('Welches Meerestier stülpt seinen Magen aus dem Körper, um Beute außen zu verdauen?', 'Seestern|Seesterne', 'Er isst also außer Haus. Jedes Mal.', { no: ['Qualle', 'Krake', 'Seeigel'] }),
  ],
  labor: [
    f('Welches Edelgas leuchtet in alten Reklameröhren rot-orange?', 'Neon', 'Alle anderen Farben sind meistens andere Gase. Heißen trotzdem alle Neonröhre.', { no: ['Argon', 'Helium', 'Xenon'] }),
    f('Welches chemische Element hat das Symbol Sb?', 'Antimon|Stibium', 'Kommt vom lateinischen Stibium. Ist ja logisch.', { no: ['Zinn', 'Strontium', 'Selen'] }),
  ],
  all: [
    f('Auf welchem Planeten steht der Olympus Mons, der höchste Vulkan im Sonnensystem?', 'Mars|Dem Mars', 'Gut zweieinhalbmal so hoch wie der Mount Everest. Mit Treppe wäre das ein langer Tag.', { no: ['Venus', 'Jupiter', 'Merkur'] }),
    f('Wie heißt der größte Mond des Saturn, der einzige Mond mit dichter Atmosphäre?', 'Titan', 'Dort regnet es Methan. Schirm trotzdem mitnehmen.', { no: ['Ganymed', 'Europa', 'Enceladus', 'Io'] }),
  ],
  erdkunde: [
    f('Welcher Fluss ist der längste Europas?', 'Wolga|Volga', 'Rund 3.500 Kilometer. Die Donau wird gerne Zweite und redet nicht drüber.', { no: ['Donau', 'Rhein', 'Dnepr'] }),
    f('Wie heißt der tiefste See der Erde?', 'Baikalsee|Baikal|Bajkal', 'Über 1.600 Meter tief. Wer da was fallen lässt, kann es vergessen.', { no: ['Kaspisches Meer', 'Tanganjikasee', 'Ladogasee'] }),
  ],
  denken: [
    z('Schläger und Ball kosten zusammen 1,10 €. Der Schläger kostet 1 € mehr als der Ball. Wie viele Cent kostet der Ball?', 5, '5 Cent', 'Nicht 10! Sonst kostet der Schläger 1,10 € und alles zusammen 1,20 €.'),
    z('Seerosen verdoppeln sich jeden Tag. Nach 48 Tagen ist der ganze See bedeckt. Nach wie vielen Tagen war die Hälfte bedeckt?', 47, 'Nach 47 Tagen', 'Nicht 24. Einen Tag vorher war es halb so viel. Verdoppeln ist fies.'),
  ],
  sprichwort: [
    { q: `${sprich} „Die frühe Tageszeit trägt Edelmetall in der Mundhöhle.“`, all: [['morgenstund', 'morgenstunde', 'morgen', 'morgens'], ['gold']], show: 'Morgenstund hat Gold im Mund', note: 'Und Mundgeruch. Das steht nur nicht drin.' },
    { q: `${sprich} „Die intellektuell schwächsten Landwirte ernten die voluminösesten Knollen.“`, all: [['bauer', 'bauern'], ['kartoffel', 'kartoffeln', 'erdaepfel']], show: 'Die dümmsten Bauern haben die dicksten Kartoffeln', note: 'Sagen immer die, deren Kartoffeln klein sind.' },
  ],
  promis: [
    f('Welche Forscherin bekam als erster Mensch zwei Nobelpreise?', 'Marie Curie|Curie|Marie Skłodowska-Curie|Marie Sklodowska Curie', 'Physik und Chemie. Ihre Notizbücher strahlen heute noch, ganz wörtlich.', { no: ['Lise Meitner', 'Albert Einstein'] }),
    f('Unter welchem Namen wurde Norma Jeane Mortenson berühmt?', 'Marilyn Monroe|Monroe|Marilyn', 'Das Kleid über dem Lüftungsschacht hat später über 4 Millionen Dollar gekostet.', { no: ['Madonna', 'Audrey Hepburn'] }),
  ],
  mampf: [
    f('Aus welcher Pflanze wird Tequila gebrannt?', 'Agave|Blaue Agave|Agaven', 'Kaktus ist falsch. Und der Wurm gehört eigentlich in Mezcal.', { no: ['Kaktus', 'Aloe Vera', 'Zuckerrohr'] }),
    f('Wie heißt die Maßeinheit für die Schärfe von Chilis?', 'Scoville|Scoville-Skala|Scoville Einheiten|SHU|Scoville Heat Units', 'Paprika: 0. Jalapeño: um die 5.000. Carolina Reaper: über 1,5 Millionen. Und dann: Notaufnahme.'),
  ],
  deutschland: [
    f('In welcher Stadt sitzt das Bundesverfassungsgericht?', 'Karlsruhe', 'Nicht in Berlin. Die Richter wollten ihre Ruhe.', { no: ['Berlin', 'Bonn', 'Leipzig'] }),
    f('Wer war der erste Bundespräsident der Bundesrepublik?', 'Theodor Heuss|Heuss|Theodor Heuß|Heuß', 'Zehn Jahre im Amt, von 1949 bis 1959. Länger darf es heute keiner.', { no: ['Konrad Adenauer', 'Adenauer', 'Heinrich Lübke'] }),
  ],
  zeitreise: [
    f('Wer wurde 1871 erster Kaiser des Deutschen Kaiserreichs?', 'Wilhelm I.|Wilhelm I|Wilhelm der Erste|Kaiser Wilhelm I|Wilhelm 1', 'Ausgerufen ausgerechnet in Versailles. Die Franzosen fanden das nur so mittel.', { no: ['Wilhelm II.', 'Wilhelm II', 'Wilhelm 2', 'Bismarck', 'Friedrich III'] }),
    z('In welchem Jahr endete der Dreißigjährige Krieg?', 1648, '1648', 'Mit dem Westfälischen Frieden. Verhandelt in zwei Städten, weil man sich nicht mal auf einen Raum einigen konnte.'),
  ],
  marken: [
    f('Welche Automarke wirbt seit Jahrzehnten mit „Vorsprung durch Technik“?', 'Audi', 'Läuft sogar auf Deutsch in britischer Werbung.', { no: ['BMW', 'Mercedes', 'VW', 'Porsche'] }),
    f('Unter welchem Namen startete Google 1996?', 'BackRub|Back Rub|Backrub', 'Übersetzt: Rückenmassage. Wäre heute ein schlechtes Verb gewesen.', { no: ['Yahoo', 'Alphabet'] }),
  ],
  koerper: [
    z('Wie viele Knochen hat ein erwachsener Mensch?', 206, '206 Knochen', 'Babys haben rund 300. Einige wachsen später zusammen.'),
    f('Wie heißt der größte Muskel des Menschen?', 'Gesäßmuskel|Großer Gesäßmuskel|Gluteus maximus|Gluteus|Pomuskel|Po-Muskel|Gesaessmuskel', 'Du sitzt gerade drauf.', { no: ['Herz', 'Bizeps', 'Oberschenkel', 'Zunge'] }),
  ],
  zocken: [
    f('Wie heißt das Pferd von Link in „The Legend of Zelda“?', 'Epona', 'Ruft man mit einer Okarina. Funktioniert bei echten Pferden nicht.', { no: ['Zelda', 'Navi'] }),
    f('Wie hieß Mario bei seinem allerersten Auftritt in „Donkey Kong“ 1981?', 'Jumpman|Jump Man|Mr. Video|Mister Video', 'Erst später bekam er den Namen des Vermieters von Nintendo of America.', { no: ['Luigi', 'Mario'] }),
  ],
  mukke: [
    f('Welche Band veröffentlichte „The Dark Side of the Moon“?', 'Pink Floyd|Floyd', 'Fast 1.000 Wochen in den US-Charts. Das Prisma kennt jeder, die Band nicht jeder.', { no: ['The Beatles', 'Led Zeppelin', 'Queen'] }),
    f('Wer war der Bassist von Queen?', 'John Deacon|Deacon', 'Er schrieb „Another One Bites the Dust“. Und war danach einfach weg.', { no: ['Brian May', 'Roger Taylor', 'Freddie Mercury'] }),
  ],
  maerchen: [
    f(`${maerchen} „Mann prahlt mit sieben Toten. Es waren Fliegen auf seinem Marmeladenbrot.“`, 'Das tapfere Schneiderlein|Tapfere Schneiderlein|Schneiderlein', 'Sieben auf einen Streich. Wer denkt bei so was nicht an Riesen?'),
    f(`${maerchen} „Mann tauscht einen Goldklumpen so lange gegen schlechtere Sachen, bis er nichts mehr hat, und ist glücklich.“`, 'Hans im Glück', 'Pferd, Kuh, Schwein, Gans, Schleifstein, Brunnen. Bester Finanzberater ever.'),
  ],
  sport: [
    z('Wie viele Spieler pro Team stehen beim Hallenvolleyball auf dem Feld?', 6, '6 Spieler', 'Beim Beachvolleyball nur zwei. Dafür mit Sonnenbrand.'),
    f('Wie heißt beim Golf ein Ergebnis von drei Schlägen unter Par?', 'Albatros|Albatross|Double Eagle', 'Birdie ist eins drunter, Eagle zwei. Je seltener, desto größer der Vogel.', { no: ['Eagle', 'Birdie', 'Condor'] }),
  ],
  amt: [
    f('Was ist „Spontanvegetation“?', 'Unkraut|Wildkraut|Wildkräuter|Unkräuter', 'Wächst ohne Antrag. Skandal.', { no: ['Rasen', 'Blume'] }),
    f('Was ist eine „Personenvereinzelungsanlage“?', 'Drehkreuz|Drehsperre|Drehtür|Drehtuer|Drehkreuze', 'Lässt immer nur einen durch. Bürokratie in Metall.', { no: ['Aufzug', 'Fahrstuhl', 'Schranke'] }),
  ],
  babys: [
    f('Wie heißt das Junge vom Rothirsch?', 'Kalb|Hirschkalb|Kälbchen|Hirschkälbchen', 'Kitz ist falsch, das gibt es beim Reh. Hirsch und Reh sind keine Ehe.', { no: ['Kitz', 'Rehkitz', 'Fohlen'] }),
    f('Wie heißt das Junge vom Aal, wenn es durchsichtig an der Küste ankommt?', 'Glasaal|Glasaale|Glas-Aal|Glas Aal', 'Geboren in der Sargassosee, dann Tausende Kilometer bis Europa. Wie sie zurückfinden, ist bis heute nicht ganz geklärt.', { no: ['Aalchen', 'Larve'] }),
  ],
  mathe: [
    z('Wie viel ist 17 mal 13?', 221, '221', '17 mal 10 plus 17 mal 3. Klingt leicht, wenn man es aufgeschrieben sieht.'),
    z('Wie viel ist 37 mal 27?', 999, '999', 'Schöner Trick: 37 mal 3 ist 111. Und 27 ist neunmal drei.'),
  ],
  glotze: [
    f('In welcher Serie arbeiten alle bei der Papierfirma Dunder Mifflin?', 'The Office|Office|Das Büro', 'Die US-Version. Das Original kommt aus England, Stromberg aus Deutschland.', { no: ['Stromberg', 'Parks and Recreation'] }),
    f('Wie lautet der zweite Vorname von Homer Simpson?', 'Jay|J', 'Homer J. Simpson. Ein Gruß an Jay Ward, den Erfinder von „Rocky und Bullwinkle“.', { no: ['Jacob', 'James', 'John'] }),
  ],

  // ---- Rätsel und Wörter
  teekessel: [
    f('Ein Wort, zwei Bedeutungen. Welches? Der eine ist ein großer Laufvogel, der andere steht in der Vase.', 'Strauß|Strauss|Blumenstrauß|Blumenstrauss', 'Und Johann Strauss hat dazu noch Walzer geschrieben. Dreifach Teekesselchen.'),
    f('Ein Wort, zwei Bedeutungen. Welches? Die eine sticht dich auf der Pferdekoppel, die andere hält dein Fahrrad an.', 'Bremse|Bremsen', 'Die Pferdebremse sticht, die Fahrradbremse quietscht. Beide nerven.', { no: ['Mücke', 'Wespe'] }),
  ],
  reim: [
    f('Es reimt sich auf „Fieber“, hat flache Zähne und baut Dämme.', 'Biber', 'Seine Zähne sind orange. Eisen im Zahnschmelz. Kein Witz.'),
    f('Es reimt sich auf „Kuchen“, ist ein Baum mit glatter grauer Rinde und gibt Bucheckern.', 'Buche|Buchen|Rotbuche', 'Und aus „Buche“ kommt das Wort „Buchstabe“. Früher ritzte man in Buchenstäbe.', { no: ['Eiche', 'Birke'] }),
  ],
  angst: [
    f('Wovor hat man bei Coulrophobie Angst?', 'Clowns|Clown|Vor Clowns', 'Mit Pennywise hat das sicher nichts zu tun.'),
    f('Wovor hat man bei Hippopoto\u00admonstro\u00adsesquippe\u00addalio\u00adphobie Angst?', 'Lange Wörter|Langen Wörtern|lange Woerter|lange Worte|langen Worten|langen Woertern', 'Der Name ist absichtlich gemein. Hat jemand mit Humor erfunden.', { no: ['Nilpferde', 'Hippos', 'Flusspferde', 'Monster'] }),
  ],
  abk: [
    f('Wofür steht „PIN“ bei deiner Bankkarte?', 'Persönliche Identifikationsnummer|Personal Identification Number|Persönliche Identifikations Nummer|Persoenliche Identifikationsnummer', '„PIN-Nummer“ sagen also doppelt gemoppelt. Sagt trotzdem jeder.'),
    { q: 'Wofür steht „Laser“? Auf Englisch.', all: [['light', 'licht'], ['amplification', 'verstaerkung'], ['stimulated', 'stimulierte', 'stimulierter'], ['emission'], ['radiation', 'strahlung']], show: 'Light Amplification by Stimulated Emission of Radiation', note: 'Laser ist also eigentlich auch eine Abkürzung. Das wissen die wenigsten.' },
  ],
  jugend: [
    f('Welches Wort wurde 2024 zum Jugendwort des Jahres gewählt?', 'Aura', 'Wer Aura hat, muss nicht mehr erklären, was Aura ist.', { no: ['Cringe', 'Goofy', 'Smash', 'Lost', 'Rizz'] }),
    f('Welches Wort war 2020 Jugendwort des Jahres?', 'lost|Lost', 'Heißt: keine Ahnung. Passte 2020 auch irgendwie zu allen.', { no: ['Cringe', 'Goofy', 'Smash', 'Aura', 'Ehrenmann', 'Sus'] }),
  ],
  ecke: [
    f('Je mehr man davon wegnimmt, desto größer wird es. Was ist es?', 'Loch|Ein Loch|Grube|Graben', 'Funktioniert auch beim Kontostand. Leider.'),
    f('Es kommt einmal in jeder Minute vor, zweimal in jedem Moment, aber nie in tausend Jahren. Was ist es?', 'M|Der Buchstabe M|Buchstabe M|ein M|Das M', 'Minute, Moment, tausend Jahre. Lies es nochmal laut.', { no: ['Zeit', 'Sekunde'] }),
  ],
  beruf: [
    f(`${beruf} „Stopft tote Tiere aus, damit sie im Museum lebendiger aussehen als dein Onkel.“`, 'Präparator|Tierpräparator|Praeparator|Ausstopfer|Taxidermist|Dermoplastiker', 'Heißt auch Taxidermist. Klingt nach Steuerberater, ist es nicht.', { no: ['Metzger', 'Jäger', 'Tierarzt'] }),
    f(`${beruf} „Trinkt beruflich Wein, spuckt ihn wieder aus und redet dann von Waldboden und Leder.“`, 'Sommelier|Sommelière|Sommeliere|Weinkellner|Somelier', 'Der Wein kostet 90 Euro. Er schmeckt nach Waldboden. Gönn dir.', { no: ['Winzer', 'Kellner', 'Barkeeper'] }),
  ],
  filmschlecht: [
    f('Welcher Film ist das? „Kleiner Junge sieht tote Leute. Bruce Willis sieht ihn. Mehr wird nicht verraten.“', 'The Sixth Sense|Sixth Sense|Der sechste Sinn', 'Der Twist ist über 25 Jahre alt. Wer ihn noch nicht kennt: Glückwunsch.'),
    f('Welcher Film ist das? „Mann vergisst alle zehn Minuten alles und schreibt sich die Wahrheit auf den Bauch.“', 'Memento', 'Christopher Nolan erzählt die Geschichte rückwärts. Danach weißt du auch nichts mehr.', { no: ['Inception', '50 erste Dates'] }),
  ],
  spielschlecht: [
    f(`${spiel} „Alle haben Schafe, keiner will Erz tauschen, und die Räuber stehen immer auf deinem Feld.“`, 'Catan|Die Siedler von Catan|Siedler von Catan|Siedler', 'Hast du Holz gegen Lehm? Nein. Niemand hat je Lehm.', { no: ['Carcassonne', 'Monopoly'] }),
    f(`${spiel} „Alle legen Landschaftskärtchen und stellen kleine Holzmännchen in Städte, Klöster und auf Wiesen.“`, 'Carcassonne|Carcasonne|Carcassone|Karkassonne', 'Benannt nach einer echten Stadt in Frankreich. Mit echten Mauern.', { no: ['Catan', 'Siedler'] }),
  ],

  // ---- Film und Musik
  glaube: [
    f('Was wirft man laut Aberglaube über die linke Schulter, nachdem man es verschüttet hat?', 'Salz|eine Prise Salz|Prise Salz', 'Damit trifft man angeblich den Teufel ins Auge. Er sitzt links. Wo auch sonst.', { no: ['Pfeffer', 'Zucker', 'Wasser'] }),
    f('Wie heißen die Nächte zwischen Weihnachten und Dreikönig, in denen man keine Wäsche aufhängen soll?', 'Raunächte|Rauhnächte|Rauchnächte|Raunaechte|Rauhnaechte|Zwölf Nächte|Zwölfnächte', 'Sonst holt die Wilde Jagd sie. Oder es regnet halt.'),
  ],
  disney: [
    f('Wie heißt der Bösewicht in „Aladdin“?', 'Dschafar|Jafar|Djafar|Dschaffar', 'Sein Papagei heißt Jago. Der redet mehr als er.', { no: ['Scar', 'Hades'] }),
    f('Wie heißt das Königreich, in dem „Die Eiskönigin“ spielt?', 'Arendelle|Arendell|Arendel', 'Inspiriert von Norwegen. Dort ist es aber auch im Sommer nicht wärmer.', { no: ['Corona', 'Weselton'] }),
  ],
  hogwarts: [
    f('Wie heißt das Gefängnis der Zauberer?', 'Askaban|Azkaban', 'Bewacht von Dementoren. Bewertungen auf Google: ein Stern.'),
    f('Aus welchem Holz ist Harry Potters Zauberstab?', 'Stechpalme|Stechpalmenholz|Holly|Ilex', 'Mit einer Phönixfeder im Kern. Voldemorts Stab ist aus Eibe.', { no: ['Eibe', 'Holunder', 'Eiche', 'Weide'] }),
  ],
  helden: [
    f('Wie heißt der Butler von Batman?', 'Alfred|Alfred Pennyworth|Pennyworth', 'Erzieher, Arzt, Koch und Mechaniker. Gehalt unbekannt.'),
    f('Mit welchem Metall ist das Skelett von Wolverine überzogen?', 'Adamantium', 'Das Schild von Captain America ist aus Vibranium. Nicht verwechseln, sonst piept der Flughafen.', { no: ['Vibranium', 'Titan', 'Stahl'] }),
  ],
  starwars: [
    f('Wie heißt der Wüstenplanet, auf dem Luke Skywalker aufwächst?', 'Tatooine|Tatooin|Tatuin', 'Zwei Sonnen und trotzdem kein Strand.', { no: ['Jakku', 'Naboo', 'Hoth'] }),
    z('Welche Nummer hatte der Befehl, mit dem die Klonkrieger die Jedi verrieten?', 66, 'Order 66', 'Zwei Zahlen, und alle Klone drehen durch. Wie ein Gruppenchat.'),
  ],
  neunziger: [
    f('Wie hieß das Ei-förmige Haustier aus Japan, das man ständig füttern musste?', 'Tamagotchi|Tamagochi|Tamagotschi', 'Gestorben in der Mathestunde. Unvergessen.', { no: ['Furby', 'Gameboy'] }),
    z('Welches Nokia-Handy kam im Jahr 2000 raus und gilt bis heute als unzerstörbar?', 3310, 'Das Nokia 3310', 'Akku: eine Woche. Spiel: Snake. Mehr brauchte man nicht.'),
  ],
  legenden: [
    f('Mit welchem Lied gewann ABBA 1974 den Eurovision Song Contest?', 'Waterloo', 'Für Großbritannien gab es von der Jury null Punkte. Napoleon hätte das verstanden.', { no: ['Dancing Queen', 'Mamma Mia', 'SOS'] }),
    f('Unter welchem Namen wurde Reginald Dwight berühmt?', 'Elton John|Sir Elton John|Elton', 'Seine Brillensammlung ist größer als jeder Optikerladen.', { no: ['Freddie Mercury', 'Rod Stewart'] }),
  ],
  pixel: [
    f('Aus welchem Land kommt das Spiel Tetris?', 'Sowjetunion|UdSSR|Russland|Sowjet Union|Russland Sowjetunion', 'Erfunden 1984 in Moskau. Die Musik ist ein russisches Volkslied.', { no: ['Japan', 'USA'] }),
    f('Wie heißt der rote Geist bei Pac-Man?', 'Blinky|Shadow|Akabei', 'Er jagt dich direkt. Pinky, Inky und Clyde sind eher die Taktiker.', { no: ['Pinky', 'Inky', 'Clyde'] }),
  ],
  poke: [
    f('Welcher Typ ist außer Drache noch sehr effektiv gegen Drachen-Pokémon? Nenne einen.', 'Eis|Fee|Ice|Fairy', 'Eis und Fee. Ein Drache, der vor Glitzer Angst hat.', { no: ['Feuer', 'Wasser', 'Stahl'] }),
    z('Welche Nummer hat Mewtu im Pokédex?', 150, 'Nr. 150', 'Mew hat die 151. Eigentlich wurde Mew heimlich noch reingeschmuggelt.'),
  ],
  serie: [
    f('Wie heißt die Stammbar in „How I Met Your Mother“?', 'MacLaren’s|MacLarens|MacLaren|McLarens|McLaren’s|MacLaren’s Pub|MacLarens Pub', 'Neun Staffeln am gleichen Tisch. Und keiner hat je bezahlt.', { no: ['Central Perk', 'Paddys Pub'] }),
    f('In welcher Stadt spielt „Breaking Bad“?', 'Albuquerque|Albuquerqe|Albukerke|Albuquerque New Mexico', 'In New Mexico. Wer es ohne Tippfehler schreibt, kriegt Extraapplaus.', { no: ['Las Vegas', 'Phoenix', 'El Paso'] }),
  ],
  kino: [
    f('Wer führte bei „Pulp Fiction“ Regie?', 'Quentin Tarantino|Tarantino', 'Und hat sich natürlich selbst eine kleine Rolle gegeben.', { no: ['Martin Scorsese', 'Steven Spielberg'] }),
    f('Wie nannte die Filmcrew den künstlichen Hai aus „Der weiße Hai“?', 'Bruce', 'Benannt nach Spielbergs Anwalt. Er ging ständig kaputt, deshalb sieht man ihn so selten.'),
  ],
  kinder: [
    f('Wie heißt der Kater von Pettersson?', 'Findus', 'Er trägt grüne Hosen. Du trägst wahrscheinlich nicht mal grüne Socken.'),
    f('Wie heißt die Stadt, in der Bibi Blocksberg wohnt?', 'Neustadt', 'Bürgermeister mit Hexenproblem. Eene meene Steuererklärung.', { no: ['Mecklenburg', 'Falkenstein'] }),
  ],
  comic: [
    f('In welcher Stadt wohnt Donald Duck?', 'Entenhausen|Duckburg', 'Laut Stadtplan liegt sie irgendwo zwischen Kalifornien und deinem Kinderzimmer.'),
    f('Wie heißt der Barde bei Asterix, der beim Festmahl immer gefesselt im Baum hängt?', 'Troubadix|Trubadix|Troubadour', 'Weil er singt. Wer Troubadix kennt, kennt den Grund.', { no: ['Miraculix', 'Majestix', 'Methusalix'] }),
  ],

  // ---- Gaming
  minecraft: [
    z('Wie viele Enderaugen passen in ein komplettes Endportal?', 12, '12 Augen', 'Manche Rahmen haben schon eins drin. Das ist das schönste Gefühl im Spiel.'),
    z('Wie viele Bücherregale braucht ein Zaubertisch höchstens für Zauber der Stufe 30?', 15, '15 Bücherregale', 'Und eins Abstand zum Tisch, sonst zählen sie nicht. Fies.'),
  ],
  gameschlecht: [
    f(`${game} „Du bist eine Ziege. Du zerstörst eine Stadt. Das ist das ganze Spiel.“`, 'Goat Simulator|Goatsimulator|Ziegen Simulator|Ziegensimulator', 'Es war als Witz gedacht. Dann haben es Millionen gekauft.'),
    f(`${game} „Ein Mann trägt Pakete durch ein leeres Amerika und muss aufpassen, dass er nicht umfällt.“`, 'Death Stranding|DeathStranding', 'Von Hideo Kojima. Mit Baby im Glas. Frag nicht.', { no: ['Euro Truck Simulator'] }),
  ],
  konsole: [
    f('Wie hieß Segas Handheld mit Farbbildschirm, der 1990 gegen den Game Boy antrat?', 'Game Gear|Gamegear|Sega Game Gear', 'Farbe! Aber sechs Batterien in drei Stunden leer.', { no: ['Game Boy', 'Nomad', 'Lynx'] }),
    f('Wie hieß die Atari-Konsole von 1977 mit Holzoptik vorne?', 'Atari 2600|2600|VCS|Atari VCS|Video Computer System', 'Echtes Furnier. So sah Zukunft damals aus.'),
  ],

  // ---- Natur und Technik
  rekord: [
    f('Welcher Vogel ist im Sturzflug der schnellste der Welt?', 'Wanderfalke|Wanderfalken|Falke', 'Über 300 km/h. Und kein Blitzer weit und breit.', { no: ['Adler', 'Steinadler', 'Mauersegler'] }),
    f('Welches Wirbeltier wird am ältesten, vermutlich bis zu 400 Jahre?', 'Grönlandhai|Groenlandhai|Grönland-Hai|Eishai', 'Wird erst mit etwa 150 Jahren erwachsen. Kennst du von deinem Bruder.', { no: ['Schildkröte', 'Grönlandwal', 'Riesenschildkröte'] }),
  ],
  laerm: [
    f('Welcher Vogel trommelt mit dem Schnabel gegen Holz, um sein Revier zu markieren?', 'Specht|Buntspecht|Spechte', 'Bis zu 20 Schläge pro Sekunde. Kopfweh kriegt er trotzdem nicht.'),
    f('Welcher Vogel aus Australien macht sogar Kettensägen und Kamera-Auslöser nach?', 'Leierschwanz|Prachtleierschwanz|Leierschwanzvogel|Lyrebird', 'Berühmt durch David Attenborough. Danach glaubt man keinem Geräusch im Wald mehr.', { no: ['Papagei', 'Kakadu', 'Beo', 'Lachender Hans'] }),
  ],
  meer: [
    f('Wie heißt die tiefste Stelle der Weltmeere?', 'Marianengraben|Challengertief|Mariannengraben|Challenger Tief', 'Fast 11 Kilometer tief. Der Mount Everest hätte da unten noch zwei Kilometer Wasser über sich.'),
    f('Welches Meerestier gilt als unsterblich, weil es sich wieder in seine Jugendform verwandeln kann?', 'Qualle|Unsterbliche Qualle|Turritopsis|Turritopsis dohrnii', 'Altern? Nö, einfach zurück auf Anfang. Wie ein Spielstand.', { no: ['Hai', 'Seestern', 'Hummer'] }),
  ],
  katze: [
    f('Wie heißt der Kater von Gargamel bei den Schlümpfen?', 'Azrael|Asrael', 'Benannt nach einem Todesengel. Fängt trotzdem nie einen Schlumpf.'),
    f('Welche Katzenrasse stammt aus der Gegend um einen großen See in der Türkei und schwimmt gerne?', 'Türkisch Van|Türkische Van|Turkish Van|Van Katze|Vankatze|Van-Katze', 'Eine Katze, die freiwillig ins Wasser geht. Die Natur hat Humor.', { no: ['Türkisch Angora', 'Angora'] }),
  ],
  krabbel: [
    f('Welcher Käfer heißt als Larve Engerling und fliegt im Frühling?', 'Maikäfer|Maikaefer', 'Lebt drei bis vier Jahre unter der Erde. Und dann ein paar Wochen Party.', { no: ['Junikäfer', 'Hirschkäfer'] }),
    f('Wie heißt der Tanz, mit dem Bienen anderen den Weg zu Futter zeigen?', 'Schwänzeltanz|Schwaenzeltanz|Schwänzel Tanz|Waggle Dance', 'Richtung über den Winkel zur Sonne, Entfernung über die Dauer. Navi aus Hintern.', { no: ['Rundtanz', 'Bienentanz'] }),
  ],
  garten: [
    f('Welche Pflanze macht viele Katzen ganz verrückt?', 'Katzenminze|Katzenkraut|Nepeta', 'Wirkt nicht bei allen Katzen. Bei manchen dafür sehr.', { no: ['Baldrian', 'Minze', 'Katzengras'] }),
    f('Welche Pflanze hat die größte Einzelblüte der Welt und stinkt nach Aas?', 'Rafflesia|Riesenrafflesie|Rafflesie|Rafflesia arnoldii', 'Fast ein Meter breit. Die Titanenwurz ist größer, aber da sind es viele Blüten zusammen.', { no: ['Titanenwurz', 'Venusfliegenfalle'] }),
  ],
  wetter: [
    f('Wie heißt die Skala, mit der man Windstärken von 0 bis 12 angibt?', 'Beaufort|Beaufortskala|Beaufort-Skala|Beaufort Skala', 'Windstärke 12 ist Orkan. Windstärke 13 ist dein Föhn im Bad.', { no: ['Richter', 'Richterskala', 'Saffir Simpson', 'Pferd', 'Pferde'] }),
    f('Wie heißen Gewitterwolken mit Fachnamen?', 'Cumulonimbus|Kumulonimbus|Cumulonimben|Cumulonimbus Wolke', 'Bis zu 15 Kilometer hoch. Darunter Picknick ist keine gute Idee.', { no: ['Cumulus', 'Stratus', 'Cirrus', 'Nimbostratus'] }),
  ],
  dino: [
    f('Wie nennt man die Flugechsen, die streng genommen gar keine Dinosaurier waren?', 'Flugsaurier|Pterosaurier|Pterosaurus|Flugechsen', 'Also ist der Pteranodon gar kein Dino. Jurassic Park hat gelogen.', { no: ['Pteranodon', 'Archaeopteryx'] }),
    f('Wie heißt der Urvogel, dessen Fossilien man in Bayern bei Solnhofen fand?', 'Archaeopteryx|Archäopteryx|Archeopteryx|Archaeopterix', 'Halb Dino, halb Vogel. Ganz Bayer.', { no: ['Pteranodon', 'Flugsaurier'] }),
  ],
  erfinder: [
    f('Welcher Deutsche baute 1941 mit der Z3 den ersten funktionierenden programmierbaren Computer?', 'Konrad Zuse|Zuse', 'Sein erster Rechner, die Z1, stand im Wohnzimmer seiner Eltern. Die waren begeistert. Bestimmt.', { no: ['Alan Turing', 'Bill Gates'] }),
    f('Wer erfand 1817 die Laufmaschine, den Vorläufer des Fahrrads?', 'Karl Drais|Drais|Karl von Drais|Freiherr von Drais', 'Ohne Pedale, ohne Bremse, mit Mut. Darum heißt sie auch Draisine.'),
  ],
  technik: [
    f('Welche Programmiersprache ist nach einer britischen Comedy-Truppe benannt?', 'Python', 'Nach Monty Python. Mit der Schlange hat das nichts zu tun.', { no: ['Java', 'Ruby', 'JavaScript'] }),
    z('Welche Zahl schreibt man im Binärsystem als 101010?', 42, '42', 'Die Antwort auf die Frage nach dem Leben, dem Universum und allem. Zufall? Nein.'),
  ],

  // ---- Welt und Geschichte
  hauptstadt: [
    f('Wie heißt die Hauptstadt von Marokko?', 'Rabat', 'Nicht Casablanca. Und nicht Marrakesch. Rabat.', { no: ['Casablanca', 'Marrakesch', 'Marrakech', 'Fes', 'Tanger'] }),
    f('Wie heißt die Hauptstadt von Myanmar?', 'Naypyidaw|Naypyitaw|Nay Pyi Taw|Naypyidau|Naypidaw', 'Seit 2005. Achtspurige Straßen, auf denen fast niemand fährt.', { no: ['Rangun', 'Yangon', 'Mandalay'] }),
  ],
  bauwerk: [
    f('In welcher Stadt steht die Hagia Sophia?', 'Istanbul|Konstantinopel|Byzanz', 'Erst Kirche, dann Moschee, dann Museum, dann wieder Moschee. Umzugsstress seit 537.', { no: ['Athen', 'Ankara', 'Rom'] }),
    f('In welchem Land steht der Tempel Angkor Wat?', 'Kambodscha|Cambodia|Kampuchea', 'Er ist sogar auf der Flagge. Welches Bauwerk schafft das schon.', { no: ['Thailand', 'Vietnam', 'Laos', 'Myanmar'] }),
  ],
  usa: [
    z('Wie viele Streifen hat die Flagge der USA?', 13, '13 Streifen', 'Für die 13 Gründungskolonien. Die Sterne kamen dazu, die Streifen blieben.'),
    f('Wer ist auf dem 100-Dollar-Schein abgebildet?', 'Benjamin Franklin|Franklin|Ben Franklin', 'Er war nie Präsident. Hat aber den Blitzableiter erfunden. Fair.', { no: ['George Washington', 'Abraham Lincoln', 'Thomas Jefferson'] }),
  ],
  oesi: [
    f('Was bestellt man in Österreich, wenn man Kren möchte?', 'Meerrettich|Merrettich|Meerettich', 'Kommt zum Tafelspitz. Und in die Nase.', { no: ['Senf', 'Wasabi'] }),
    f('Was liegt in Österreich auf dem Teller, wenn es Fisolen gibt?', 'Grüne Bohnen|Bohnen|Gruene Bohnen|Brechbohnen|Prinzessbohnen|Buschbohnen', 'Und Karfiol ist Blumenkohl. Lektion 2 gibt es morgen.', { no: ['Erbsen', 'Blumenkohl'] }),
  ],
  moin: [
    f('Was meint ein Bayer, wenn er sagt: „So ein Schmarrn!“?', 'Unsinn|Quatsch|Blödsinn|Bloedsinn|Mist', 'Kaiserschmarrn ist was anderes. Der ist kein Unsinn, der ist Pflicht.'),
    f('Was macht man in Norddeutschland mit einem „Feudel“?', 'Boden wischen|Putzen|Aufwischen|Wischlappen|Putzlappen|Lappen|Aufnehmer|Wischtuch|Bodentuch', 'Woanders heißt er Aufnehmer, Leuwagen oder Lappen. Sauber wird es mit allen.'),
  ],
  ritter: [
    f('Wie heißt der Hauptturm einer Burg, in den man sich zuletzt zurückzog?', 'Bergfried|Bergfrid', 'Nicht Burgfried. Und nicht der Freund von der Burg.', { no: ['Palas', 'Zinne', 'Donjon'] }),
    f('Wie heißt der kleine Erker an der Burgmauer, aus dem man Steine und Heißes auf Angreifer warf?', 'Pechnase|Pechnasen|Gusserker|Maschikuli', 'Pech brauchte es dafür nicht. Wer drunter stand, hatte es.', { no: ['Zinne', 'Schießscharte', 'Fallgitter'] }),
  ],
  rom: [
    f('Welcher Fluss fließt durch Rom?', 'Tiber|Tevere', 'Romulus und Remus trieben darin im Körbchen. Heute treiben da eher Fahrräder.', { no: ['Po', 'Arno'] }),
    f('Wie heißt der Wall, den die Römer quer durch Nordengland bauten?', 'Hadrianswall|Hadrians Wall|Hadrianwall|Hadrian’s Wall|Hadrianswal', 'Kaiser Hadrian wollte die Schotten draußen halten. Das Wetter kam trotzdem durch.', { no: ['Limes', 'Antoninuswall'] }),
  ],
  goetter: [
    f('Wie heißt der griechische Gott der Unterwelt?', 'Hades|Pluto|Plouton', 'Der Römer nannte ihn Pluto. Der Hund kam später.', { no: ['Zeus', 'Poseidon', 'Ares'] }),
    f('Wie heißt das achtbeinige Pferd von Odin?', 'Sleipnir|Sleipner|Sleipni', 'Acht Beine, also doppelt so schnell. So funktioniert Mathe bei Göttern.'),
  ],
  teller: [
    f('Aus welchem Land kommt Ceviche, roher Fisch in Limettensaft?', 'Peru', 'Die Säure gart den Fisch. Ohne Herd, ohne Stress.', { no: ['Mexiko', 'Spanien', 'Chile'] }),
    f('Aus welchem Land kommt Poutine, also Pommes mit Bratensoße und Käsebruch?', 'Kanada|Canada|Quebec', 'Aus Québec. Diät auf Französisch: gibt es nicht.', { no: ['USA', 'Frankreich', 'Belgien'] }),
  ],
  vokabel: [
    f('Was sagt man auf Spanisch mit „La cuenta, por favor“?', 'Die Rechnung bitte|Die Rechnung|Rechnung bitte|Zahlen bitte|Ich möchte zahlen', 'Das wichtigste Wort nach „Cerveza“.'),
    f('Was heißt das finnische „Kiitos“?', 'Danke|Dankeschön|Danke schön', 'Finnisch hat 15 Fälle. Bei „Danke“ zum Glück keinen.', { no: ['Bitte', 'Hallo', 'Prost'] }),
  ],
  superlativ: [
    f('Wie heißt der höchste Wasserfall der Erde?', 'Salto Ángel|Salto Angel|Angel Falls|Angel-Fall|Kerepakupai Merú|Engelsfall', 'In Venezuela, fast 1.000 Meter. Der Rheinfall ist dagegen eine Dusche.', { no: ['Niagarafälle', 'Iguazú', 'Victoriafälle'] }),
    f('Wie heißt der größte See der Erde?', 'Kaspisches Meer|Kaspisee|Kaspische Meer|Kaspi', 'Heißt Meer, ist aber ein See. Salzig ist er trotzdem.', { no: ['Baikalsee', 'Oberer See', 'Viktoriasee'] }),
  ],

  // ---- Essen und Alltag
  kueche: [
    f('Wie heißt das Garen im Vakuumbeutel bei niedriger Temperatur im Wasserbad?', 'Sous-vide|Sous vide|Sousvide|Su vid', 'Heißt übersetzt „unter Vakuum“. Klingt eleganter als „Beutel in Topf“.'),
    f('Welche Reaktion macht ein Steak beim Anbraten braun und lecker?', 'Maillard-Reaktion|Maillard|Maillard Reaktion|Maillardreaktion|Majar', 'Nach dem Franzosen Louis-Camille Maillard. Klingt wie „Majar“, schreibt sich wie ein Rätsel.', { no: ['Karamellisierung', 'Oxidation'] }),
  ],
  prost: [
    f('Aus welchem Obst wird Calvados gebrannt?', 'Äpfel|Apfel|Aepfel|Apfelwein|Cidre', 'Aus der Normandie. Manchmal ist auch ein bisschen Birne drin.', { no: ['Birne', 'Pflaume', 'Traube'] }),
    f('Nach welcher Pflanze ist Absinth benannt?', 'Wermut|Wermutkraut|Artemisia absinthium|Artemisia', 'Die grüne Fee. Van Gogh war Stammkunde.', { no: ['Anis', 'Fenchel', 'Minze'] }),
  ],
  zucker: [
    f('Aus welchem Land kommt Ferrero, die Firma hinter Nutella?', 'Italien|Italy', 'Aus Alba im Piemont. Haselnüsse gab es da genug.', { no: ['Deutschland', 'Schweiz', 'Frankreich'] }),
    f('Bei welchem Fest in Mexiko verschenkt man bunte Totenköpfe aus Zucker?', 'Día de los Muertos|Dia de los Muertos|Tag der Toten|Totenfest|Day of the Dead|Allerseelen', 'Mehr Party als Trauer. Mit orangen Studentenblumen und dem Lieblingsessen der Verstorbenen.', { no: ['Halloween'] }),
  ],
  haushalt: [
    f('Was bedeutet auf dem Wäscheetikett ein Kreis in einem Quadrat?', 'Trockner|Wäschetrockner|Trocknergeeignet|Darf in den Trockner|Trockner geeignet|Tumbler|Trommeltrocknen', 'Durchgestrichen heißt es: bitte nicht. Und dann tut man es trotzdem.', { no: ['Waschen', 'Bügeln', 'Reinigung', 'Nicht trocknen', 'Nicht in den Trockner', 'Trocknen verboten'] }),
    f('Was bedeutet auf dem Wäscheetikett ein durchgestrichenes Dreieck?', 'Nicht bleichen|Nicht Bleichen|Kein Bleichmittel|Keine Bleiche|Nicht chloren|Ohne Bleichmittel', 'Der Rest des Etiketts ist übrigens auch keine Kunst, sondern Anleitung.', { no: ['Nicht bügeln', 'Nicht waschen', 'Nicht trocknen'] }),
  ],
  xmas: [
    f('In welchem Land heißt der Weihnachtsmann „Joulupukki“?', 'Finnland|Finland|Suomi', 'Heißt übersetzt „Weihnachtsbock“. Kein Witz.', { no: ['Schweden', 'Norwegen', 'Island'] }),
    f('Welcher Hamburger Theologe hat den Adventskranz erfunden?', 'Johann Hinrich Wichern|Wichern|Johann Wichern|Hinrich Wichern', 'Das Original war ein Wagenrad mit einer Kerze für jeden Tag bis Weihnachten. Vier dicke für die Sonntage.'),
  ],
  liebe: [
    f('Wie heißt der Hochzeitstag nach 25 Jahren Ehe?', 'Silberne Hochzeit|Silberhochzeit|Silber', 'Nach einem Jahr ist Papierhochzeit. Passt, da wird noch viel Papierkram erledigt.', { no: ['Goldene Hochzeit', 'Perlenhochzeit', 'Eiserne Hochzeit', 'Diamantene Hochzeit'] }),
    f('Wie heißt der Hochzeitstag nach 65 Jahren Ehe?', 'Eiserne Hochzeit|Eisenhochzeit|Eisen|Eiserne', 'Nach 60 kommt Diamant, nach 65 Eisen. Weil man es dann wirklich ausgehalten hat.', { no: ['Diamantene Hochzeit', 'Goldene Hochzeit', 'Gnadenhochzeit', 'Steinerne Hochzeit', 'Silberne Hochzeit', 'Perlenhochzeit'] }),
  ],

  // ---- Sport und Tanz
  fussball: [
    f('Welches Land wurde 1930 der erste Fußball-Weltmeister?', 'Uruguay', 'Damals mit 13 Teams. Die Europäer kamen per Schiff, zwei Wochen lang.', { no: ['Brasilien', 'Argentinien', 'Italien'] }),
    f('Welcher deutsche Verein gewann 1997 die Champions League?', 'Borussia Dortmund|Dortmund|BVB', 'Lars Ricken traf 16 Sekunden nach seiner Einwechslung per Bogenlampe.', { no: ['Bayern München', 'Bayern', 'Schalke', 'Hamburger SV'] }),
  ],
  olympia: [
    f('In welcher Stadt fanden 1896 die ersten Olympischen Spiele der Neuzeit statt?', 'Athen|Athens', 'Damals gab es für den Sieg Silber. Gold kam erst später.', { no: ['Olympia', 'Paris', 'London'] }),
    f('Welche Stadt richtet die Olympischen Sommerspiele 2032 aus?', 'Brisbane', 'In Australien. Nicht Sydney, nicht Melbourne. Brisbane.', { no: ['Sydney', 'Melbourne', 'Los Angeles'] }),
  ],
  komisch: [
    f(`${sport} Männer tragen ihre Frau so schnell wie möglich durch einen Hindernisparcours mit Wassergraben.`, 'Frauentragen|Frauen tragen|Wife Carrying|Eukonkanto|Ehefrauentragen', 'Erfunden in Finnland. Der Sieger bekommt das Gewicht seiner Frau in Bier.'),
    f(`${sport} Wie Volleyball, aber man darf nur Füße, Knie, Brust und Kopf benutzen. Beliebt in Südostasien.`, 'Sepak Takraw|Sepaktakraw|Takraw|Sepak', 'Mit Fallrückziehern am Netz. Sieht aus wie Kung-Fu mit Ball.', { no: ['Fußball', 'Footvolley', 'Fußballtennis'] }),
  ],
  tanz: [
    f('Aus welchem Land kommt der Tango ursprünglich?', 'Argentinien|Argentina|Uruguay|Buenos Aires', 'Aus den Hafenvierteln von Buenos Aires und Montevideo. Erst später wurde er schick.', { no: ['Spanien', 'Brasilien', 'Kuba'] }),
    f('Welcher schnelle Tanz aus den 1920ern ist nach einer Stadt in den USA benannt?', 'Charleston', 'Mit einwärts gedrehten Knien. Sieht schwerer aus, als es ist. Nein, ist schwer.', { no: ['Swing', 'Lindy Hop', 'Boogie'] }),
  ],
  winter: [
    f('Wie heißt der einzige Sprung im Eiskunstlauf, der vorwärts abgesprungen wird?', 'Axel|Axel Paulsen|Axel-Sprung', 'Benannt nach Axel Paulsen. Beim dreifachen Axel sind es dreieinhalb Drehungen in unter einer Sekunde.', { no: ['Lutz', 'Rittberger', 'Salchow', 'Toeloop', 'Flip'] }),
    z('Wie viele Meter lang ist eine Strafrunde im Biathlon?', 150, '150 Meter', 'Pro Fehlschuss eine. Wer fünfmal daneben schießt, macht Kardio.'),
  ],
};
