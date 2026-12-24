// Familien-Weihnacht: zwölf Kategorien, genau ein ganzes Spiel. Die Reihenfolge ist die im Spiel
// (1 bis 6 auf Board 1, 7 bis 12 auf Board 2). fest: true = wird nie zufällig ausgelost.
import { f, z, k as kat } from './kurz.js';

const k = (id, name, icon, ...items) => ({ ...kat(id, name, icon, 'familie', ...items), fest: true });
const alle = (id, name, icon, kind, ...items) => ({ id, name, icon, thema: 'familie', auch: 'alle', all: true, fest: true, items: items.map((q) => ({ kind, p: {}, ...q })) });
const rat = (q, t, note) => ({ q, t, show: `Beliebt: ${t.slice(0, 3).map((x) => x.split('|')[0]).join(', ')}`, note });
const pin = (q, t, show, note) => ({ q, t, p: { map: 'europa' }, show, note });
const mal = (q, shape, show, note) => ({ q, t: shape, p: { shape }, show, note });

export default [
  // ---- Board 1
  alle('f_rat', 'Familienrat', '🛋️', 'gedanke',
    rat('Wer schläft heute als Erster auf der Couch ein? Schreib „Papa“, „Mama“ oder einen Namen, aber nicht „ich“!', ['Papa|Vater|Papi|Paps', 'Mama|Mutter|Mami', 'Alle', 'Keiner|Niemand'], 'Er schläft nicht. Er „ruht nur kurz die Augen aus“.'),
    rat('Was dauert an Heiligabend immer viel zu lange?', ['Geschenke|Bescherung|die Geschenke|Geschenke auspacken|Auspacken|Geschenke einpacken', 'Essen|Kochen|das Essen', 'Warten|das Warten', 'Kirche|Gottesdienst|Messe', 'Aufräumen|Abwasch|Spülen', 'Baum schmücken|Baum|Baum aufstellen|Christbaum'], 'Und das Papier wird aufgehoben. Für nächstes Jahr. Seit 1994.'),
    rat('Was gehört auf die perfekte Weihnachts-Pizza?', ['Salami', 'Käse|Mozzarella|extra Käse', 'Schinken|Prosciutto', 'Pilze|Champignons', 'Tomaten|Tomatensoße|Tomate', 'Oliven', 'Rucola', 'Thunfisch', 'Ananas', 'Peperoni'], 'Wer „Ananas“ geschrieben hat, spült heute ab.'),
    rat('Wonach riecht Weihnachten? Nenne einen Geruch!', ['Zimt', 'Tanne|Tannenbaum|Baum|Tannennadeln|Christbaum|Tannenzweige', 'Plätzchen|Kekse|Gebäck', 'Glühwein|Punsch', 'Orange|Orangen|Mandarine|Mandarinen', 'Kerzen|Kerze|Kerzenwachs', 'Lebkuchen', 'Spekulatius', 'Weihrauch', 'Vanille'], 'Ab 22 Uhr riecht es nach „Wer hat die Kerze ausgepustet?“')),

  k('f_nuss', 'Drei Haselnüsse', '🌰',
    f('„Drei Haselnüsse für Aschenbrödel“: Was steckt in den drei Haselnüssen?', 'Kleider|Kleid|Kleidung|Ballkleid|Klamotten|Outfits|Gewänder', 'Jagdgewand, Ballkleid, Brautkleid. Lieferzeit: null Tage. Rückgabe: ausgeschlossen.', { no: ['Haselnüsse', 'Schuhe'] }),
    f('Welcher Vogel passt im Film auf Aschenbrödels Schmuckkästchen auf?', 'Eule|Rosalie|die Eule Rosalie|Kauz', 'Sie heißt Rosalie und schaut dich an, als hättest du die Hausaufgaben vergessen.', { no: ['Taube', 'Tauben'] }),
    f('Wie heißt Aschenbrödels weißes Pferd im Film?', 'Nikolaus|Nikolas', 'Gespielt von zwei Pferden: Ibrahim in der Tschechoslowakei, Kalif in der DDR.', { no: ['Kasperle', 'Rosalie'] }),
    f('Auf der Treppe von welchem Schloss in Sachsen verliert Aschenbrödel ihren Schuh?', 'Moritzburg|Schloss Moritzburg', 'Den Schuh kann man dort heute anprobieren. Einen Prinzen gibt es nicht dazu.', { no: ['Neuschwanstein', 'Pillnitz'] })),

  k('f_kekse', 'Plätzchen-Polizei', '🍪',
    f('Sieht aus wie ein kleiner Mond, ist voller Puderzucker und zerbricht beim Hinschauen. Welches Plätzchen ist gesucht?', 'Vanillekipferl|Vanillekipfel|Kipferl|Vanillekipferln', 'Das Beweismittel klebt noch an deinem Pulli.'),
    f('Welches würzige, dünne Gebäck wird mit Bildern bedruckt, oft mit Szenen vom heiligen Nikolaus?', 'Spekulatius|Spekulazius|Mandelspekulatius|Gewürzspekulatius', 'Geht bei manchen Familien immer als Erstes weg. Wir nennen keine Namen.', { no: ['Lebkuchen'] }),
    f('Aus welcher Pflanzenfamilie kommt die echte Vanille? Es ist eine beliebte Topfblume.', 'Orchidee|Orchideen|Orchideengewächse', 'Also schön gießen, vielleicht wachsen auf dem Fensterbrett bald Kipferl.', { no: ['Rose', 'Lilie'] }),
    f('Welches Triebmittel für Lebkuchen wurde früher aus Geweihen gewonnen?', 'Hirschhornsalz|Hirschhorn|Hirschsalz', 'Rudolph hat diese Frage gelesen und das Haus verlassen.', { no: ['Pottasche', 'Backpulver', 'Natron'] })),

  k('f_bayern', 'Mia san mia', '⚽',
    f('In welchem Stadion spielt der FC Bayern seine Heimspiele?', 'Allianz Arena|Allianzarena|Allianz-Arena', 'Von außen sieht sie aus wie ein sehr teures Schlauchboot.', { no: ['Olympiastadion', 'Signal Iduna Park'] }),
    f('Welcher Bayern-Spieler mit der 25 nannte sich selbst „Raumdeuter“?', 'Thomas Müller|Müller|Thomas Mueller', 'Dünne Waden, dicke Trophäensammlung.', { no: ['Gerd Müller', 'Manuel Neuer'] }),
    f('Wie heißt das Bären-Maskottchen vom FC Bayern?', 'Berni|Bernie|Berni der Bär', 'Seit 2004 dabei und noch nie eingewechselt worden.', { no: ['Bazi', 'Emma', 'Hennes'] }),
    f('Wer köpfte Bayern 2020 im Champions-League-Finale gegen Paris zum 1:0-Sieg?', 'Kingsley Coman|Coman', 'Geboren in Paris, ausgebildet in Paris, dann das. Weihnachten bei den Nachbarn war schwierig.', { no: ['Robert Lewandowski', 'Lewandowski', 'Serge Gnabry', 'Gnabry', 'Thomas Müller', 'Arjen Robben'] })),

  k('f_brett', 'Wer schummelt, spült ab', '🎲',
    z('Welche Zahl musst du bei „Mensch ärgere Dich nicht“ würfeln, um loslaufen zu dürfen?', 6, 'Eine 6', 'Alle anderen haben eine. Du sitzt seit zwanzig Minuten im Häuschen.'),
    f('Oberst von Gatow, die Bibliothek und ein Kerzenleuchter. Welches Brettspiel ist das?', 'Cluedo|Clue|Kluedo', 'Es war immer der, der am lautesten „Ich war’s nicht“ ruft.', { no: ['Scotland Yard'] }),
    z('Wie viele Punkte bringt ein Kniffel, also fünf gleiche Würfel?', 50, '50 Punkte', 'Und das Recht, zehn Minuten lang unerträglich zu sein.'),
    f('Zwei Tiere, ein Wettrennen: Welches Brettspiel wurde 1979 das allererste „Spiel des Jahres“?', 'Hase und Igel|Der Hase und der Igel|Hase & Igel', 'Man läuft mit Karotten. Benzin war damals schon teuer.', { no: ['Hase', 'Igel', 'Hase und Schildkröte'] })),

  alle('f_malen', 'Picasso unterm Baum', '🖍️', 'malen',
    mal('Mal den Umriss von einem Tannenbaum: drei Etagen und unten ein Stamm!', 'baum', 'Ein Tannenbaum', 'Schief? Dann sieht er genauso aus wie der im Wohnzimmer.'),
    mal('Mal einen Schneemann: kleine Kugel oben, große Kugel unten!', 'schneemann', 'Ein Schneemann', 'Hält auf dem Bildschirm länger als im Garten.'),
    mal('Mal das Haus vom Nikolaus: ein Quadrat mit Kreuz drin und ein Dach drauf!', 'haus', 'Das Haus vom Nikolaus', 'Einmal abgesetzt? Wir haben es alle gesehen.'),
    mal('Mal den Umriss von einem Zimtstern mit sechs Zacken!', 'zimtstern', 'Ein Zimtstern', 'Fehlt eine Zacke? Dann hat wieder jemand genascht.')),

  // ---- Board 2
  alle('f_zahl', 'Pi mal Christbaum', '🤷', 'zahl',
    { q: 'Wie viele Stäbchen hat ein normales Mikado-Spiel?', t: 41, p: { unit: 'Stäbchen' }, show: '41 Stäbchen', note: 'Vierzig davon wackeln, sobald du atmest.' },
    { q: 'Im Lied „The Twelve Days of Christmas“ gibt es zwölf Tage lang immer mehr Geschenke. Wie viele sind es insgesamt?', t: 364, p: { unit: 'Geschenke' }, show: '364 Geschenke', note: 'Eins für fast jeden Tag im Jahr. Darunter sehr viele Vögel. Wer räumt das weg?' },
    { q: 'In welchem Jahr kam „Drei Haselnüsse für Aschenbrödel“ ins Kino?', kind: 'regler', t: 1973, p: { min: 1940, max: 2010 }, show: '1973', note: 'Seitdem läuft er jedes Weihnachten ungefähr vierzigmal.' },
    { q: 'Wie viele Inseln, Inselchen und Felsen hat Kroatien laut Tourismus-Werbung?', t: 1244, p: { unit: 'Inseln' }, show: '1.244 Inseln', note: 'Bewohnt sind nur knapp 50. Auf den anderen gibt es endlich mal Ruhe.' }),

  k('f_labor', 'Labor unterm Baum', '🧪',
    f('Welches Molekül speichert unser Erbgut? Drei Buchstaben reichen.', 'DNA|DNS|Desoxyribonukleinsäure', 'Der Grund, warum am Tisch alle dieselbe Nase haben.', { no: ['RNA', 'RNS', 'ATP'] }),
    f('Wie heißt der rote Blutfarbstoff, der den Sauerstoff durch den Körper trägt?', 'Hämoglobin|Haemoglobin|Hemoglobin', 'Enthält Eisen. Rosten kannst du trotzdem nicht.', { no: ['Melanin', 'Myoglobin'] }),
    f('Welches Enzym in der Spucke zerlegt die Stärke im Pizzateig schon beim Kauen?', 'Amylase|Alpha-Amylase|Speichelamylase|Ptyalin', 'Lange genug kauen, dann schmeckt der Rand süß. Oder einfach Spekulatius nehmen.', { no: ['Pepsin', 'Lipase', 'Lactase', 'Laktase'] }),
    f('Zellen gewinnen in den Mitochondrien Energie. Welcher Kreislauf ist auch nach dem Hildesheimer Hans Adolf Krebs benannt?', 'Citratzyklus|Zitratzyklus|Zitronensäurezyklus|Citratcyclus|Krebszyklus|Krebs-Zyklus|Tricarbonsäurezyklus', 'Läuft auch im Schlaf auf der Couch weiter. Ohne Pause, seit Jahren.', { no: ['Calvinzyklus', 'Calvin-Zyklus', 'Harnstoffzyklus', 'Glykolyse'] })),

  k('f_pferd', 'Hü, hott und Hafer', '🐴',
    f('Die drei Grundgangarten vom Pferd sind Schritt, Trab und …?', 'Galopp|der Galopp|Gallop', 'So bewegt sich diese Familie, wenn jemand „Essen ist fertig“ ruft.', { no: ['Tölt', 'Passgang'] }),
    f('Wie heißt ein kastrierter Hengst?', 'Wallach|der Wallach', 'Seitdem deutlich entspannter. Er redet nicht gern drüber.', { no: ['Stute', 'Ochse', 'Fohlen'] }),
    f('Für welche weiche Extra-Gangart sind Islandpferde berühmt?', 'Tölt|Toelt|Tölten|der Tölt', 'Man kann dabei ein volles Bierglas halten. Wird auf Island wirklich gemacht.', { no: ['Pass', 'Rennpass', 'Trab', 'Galopp'] }),
    f('Wie heißt in der Dressur der Trab fast auf der Stelle?', 'Piaffe|die Piaffe|Piaffieren|Piaf', 'Viel Bewegung und trotzdem nicht vom Fleck. Kennt man vom Geschenkeeinpacken.', { no: ['Passage', 'Pirouette', 'Levade', 'Traversale'] })),

  k('f_mode', 'Laufsteg im Schlafanzug', '👗',
    f('Coco Chanel machte ein kleines Kleid weltberühmt. Welche Farbe hatte es?', 'Schwarz|das kleine Schwarze|kleines Schwarzes', 'Passt zu allem. Nur nicht zu Puderzucker.', { no: ['Weiß', 'Rot'] }),
    f('Paris, London, New York und …? Welche italienische Stadt gehört zu den vier großen Modewochen?', 'Mailand|Milano|Milan', 'Die Pizza ist in Neapel besser, aber da passt danach das Kleid nicht mehr.', { no: ['Rom', 'Florenz'] }),
    f('Von welchem Tier kommt echte Kaschmirwolle?', 'Ziege|Ziegen|Kaschmirziege|Kaschmirziegen', 'Die Ziege friert, damit du beim Kaffee gut aussiehst.', { no: ['Schaf', 'Alpaka', 'Lama', 'Kaninchen'] }),
    f('Zackige Karos, meist schwarz-weiß, auf Französisch „pied-de-poule“, also Hühnerfuß. Wie heißt das Muster auf Deutsch?', 'Hahnentritt|Hahnentrittmuster|Hahnentritt-Muster', 'Franzosen sehen ein Huhn, Deutsche einen Hahn, der jemanden tritt.', { no: ['Hühnerfuß', 'Pepita', 'Karo', 'Fischgrät', 'Vichy'] })),

  k('f_bits', 'Bits, Bots und Bugs', '🤖',
    f('Wofür steht die Abkürzung „KI“?', 'Künstliche Intelligenz|artificial intelligence', 'Wartet seit Jahren darauf, dass die natürliche mitzieht.'),
    f('Grüne Mütze, spitze Ohren: Wie heißt der Held, der bei Nintendo ständig Prinzessin Zelda rettet?', 'Link', 'Nein, er heißt nicht Zelda. Danke, dass du es fast gesagt hättest.', { no: ['Zelda', 'Luigi', 'Peter Pan'] }),
    f('Wie nennt man es, wenn eine KI völlig überzeugt etwas Falsches erfindet?', 'Halluzination|Halluzinieren|Halluzinationen|halluziniert|sie halluziniert', 'Bei Menschen heißt es „Onkel nach dem dritten Glühwein“.', { no: ['Lügen', 'Bug', 'Fake News'] }),
    f('Wofür steht das „T“ in ChatGPT?', 'Transformer|Transformers', 'Generative Pre-trained Transformer. Verwandelt sich trotzdem nie in ein Auto.', { no: ['Text', 'Technology', 'Technologie', 'Trained', 'Training', 'Talk'] })),

  alle('f_adria', 'Sommer, Sonne, Adria', '🏖️', 'karte',
    pin('Wo liegt Venedig?', [45.44, 12.33], 'Venedig, Italien', 'Einmal falsch abgebogen und der Koffer schwimmt.'),
    pin('Wo liegt Split?', [43.51, 16.44], 'Split, Kroatien', 'Ein römischer Kaiser baute sich hier den Alterssitz. Direkt am Meer, der kannte sich aus.'),
    pin('Hier wurde die Pizza Margherita berühmt: Wo liegt Neapel?', [40.85, 14.27], 'Neapel, Italien', 'Heute Abend liegt es eigentlich auf eurem Teller.'),
    pin('Wo liegt Dubrovnik?', [42.65, 18.09], 'Dubrovnik, Kroatien', 'Bekannt aus „Game of Thrones“. Die Drachen parken außerhalb der Altstadt.')),
];
