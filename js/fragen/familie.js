// Familien-Weihnacht: ein fertiges Spiel plus zwei Kategorien zum Tauschen. FEST_SPIEL unten legt fest,
// was der Knopf „Alle zwölf nehmen“ auswählt. fest: true = wird nie zufällig ausgelost.
import { f, z, k as kat } from './kurz.js';

const k = (id, name, icon, ...items) => ({ ...kat(id, name, icon, 'familie', ...items), fest: true });
const alle = (id, name, icon, kind, ...items) => ({ id, name, icon, thema: 'familie', auch: 'alle', all: true, fest: true, items: items.map((q) => ({ kind, p: {}, ...q })) });
const rat = (q, t, note) => ({ q, t, show: `Beliebt: ${t.slice(0, 3).map((x) => x.split('|')[0]).join(', ')}`, note });
const mal = (q, shape, show, note) => ({ q, t: shape, p: { shape }, show, note });

// 1 bis 6 auf Board 1, 7 bis 12 auf Board 2. autoland kommt aus mitmachen.js.
export const FEST_SPIEL = ['f_rat', 'f_nuss', 'f_kekse', 'f_bayern', 'f_brett', 'f_malen', 'f_zahl', 'f_labor', 'f_tier', 'f_kino', 'f_bits', 'autoland'];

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

  // eigene 3D-Bilder aus Blender
  k('f_brett', 'Brettspiel-Wissen', '🎲',
    f('Welches Spiel ist das? Tipp: Der Name verrät, wann Schluss ist.', 'Vier gewinnt|4 gewinnt|Connect Four|Viergewinnt', 'Das Schönste daran ist, unten alles rausrasseln zu lassen.', { img: 'assets/brett1.webp' }),
    f('Welches Spiel ist das? Tipp: Hier darf niemand niesen.', 'Jenga|Wackelturm|Der verrückte Turm|Stapelturm', '„Der war vorher schon locker!“ Nein. War er nicht.', { img: 'assets/brett2.webp', no: ['Bauklötze'] }),
    f('Welches Spiel ist das? Tipp: Wer zuerst alle Steine nach Hause bringt, gewinnt.', 'Backgammon|Tavla|Tavli|Tric Trac', 'Steckt auf der Rückseite von jedem Schachkasten. Die Regeln kennt immer nur einer.', { img: 'assets/brett3.webp', no: ['Dame', 'Mühle'] }),
    f('Welches Spiel ist das? Tipp: Es kommt aus China und ist weit über 2.000 Jahre alt.', 'Go|Weiqi|Wei Qi|Baduk|Igo', '2016 verlor hier ein Weltklasse-Spieler gegen eine KI. Sie hat nicht mal gegrinst.', { img: 'assets/brett4.webp', no: ['Reversi', 'Othello', 'Dame', 'Mühle', 'Schach'] })),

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

  k('f_tier', 'Tierwissen mit Miau', '🐱',
    f('Wie heißt das Geräusch, das eine zufriedene Katze macht?', 'Schnurren|Schnurrt|das Schnurren|Schnurr', 'Heißt übersetzt: „Du darfst weitermachen, Personal.“', { no: ['Miauen', 'Fauchen'] }),
    z('Wie viele Herzen hat ein Oktopus?', 3, '3 Herzen', 'Liebeskummer dauert bei ihm entsprechend dreimal so lang.'),
    f('Welchen Geschmack können Katzen nicht schmecken?', 'Süß|Süßes|Süße|Zucker', 'Dein Spekulatius ist also sicher. Runtergeschubst wird er trotzdem.', { no: ['Sauer', 'Salzig', 'Bitter', 'Umami'] }),
    f('Pferde ziehen dabei die Oberlippe hoch, Katzen gucken mit offenem Mund ganz angewidert. Wie heißt dieses besondere Riechen?', 'Flehmen|das Flehmen|Flämen|flehmt', 'Das gleiche Gesicht macht Papa, wenn er am Rosenkohl riecht.', { no: ['Wittern', 'Schnuppern', 'Gähnen', 'Wiehern'] })),

  k('f_kino', 'Weihnachtskino für Eilige', '🎬',
    f('Welcher Weihnachtsfilm ist das? „Familie fliegt nach Paris und vergisst ein Kind. Das Kind foltert zwei Einbrecher.“', 'Kevin – Allein zu Haus|Kevin allein zu Haus|Kevin allein zuhause|Kevin|Home Alone', 'Heute hätte die Fluggesellschaft das Kind vergessen und den Koffer mitgenommen.', { no: ['Kevin allein in New York'] }),
    f('Welcher Weihnachtsfilm ist das? „Grüner Nachbar hasst Lärm, klaut einem ganzen Dorf die Geschenke und wird danach zum Essen eingeladen.“', 'Der Grinch|Grinch', 'Bis zur Hälfte des Films hat er eigentlich in allem recht.', { no: ['Shrek', 'Hulk'] }),
    f('Welcher Weihnachtsfilm ist das? „Höflicher Junge aus New York zieht zum grantigsten Opa Englands und erbt dafür den Titel.“', 'Der kleine Lord|Kleiner Lord|Little Lord Fauntleroy', 'Das Kind sagt zwei Stunden lang nur nette Sachen. Kein Vergleich zu euch früher.', { no: ['Oliver Twist'] }),
    f('Welcher Weihnachtsfilm ist das? „Engel ohne Flügel zeigt verzweifeltem Mann, wie die Stadt ohne ihn aussehen würde.“ Schwarz-weiß, von 1946.', 'Ist das Leben nicht schön?|Ist das Leben nicht schön|It’s a Wonderful Life', 'War im Kino erst ein Flop. Heute heulen alle, sogar die, die „nur kurz mitschauen“.', { no: ['Das Leben ist schön', 'Eine Weihnachtsgeschichte', 'Das Wunder von Manhattan'] })),

  k('f_bits', 'Bits, Bots und Bugs', '🤖',
    f('Wofür steht die Abkürzung „KI“?', 'Künstliche Intelligenz|artificial intelligence', 'Wartet seit Jahren darauf, dass die natürliche mitzieht.'),
    f('Grüne Mütze, spitze Ohren: Wie heißt der Held, der bei Nintendo ständig Prinzessin Zelda rettet?', 'Link', 'Nein, er heißt nicht Zelda. Danke, dass du es fast gesagt hättest.', { no: ['Zelda', 'Luigi', 'Peter Pan'] }),
    f('Wie nennt man es, wenn eine KI völlig überzeugt etwas Falsches erfindet?', 'Halluzination|Halluzinieren|Halluzinationen|halluziniert|sie halluziniert', 'Bei Menschen heißt es „Onkel nach dem dritten Glühwein“.', { no: ['Lügen', 'Bug', 'Fake News'] }),
    f('Wofür steht das „T“ in ChatGPT?', 'Transformer|Transformers', 'Generative Pre-trained Transformer. Verwandelt sich trotzdem nie in ein Auto.', { no: ['Text', 'Technology', 'Technologie', 'Trained', 'Training', 'Talk'] })),

  // ---- Zum Tauschen: nicht im Zwölferpaket, liegen aber im selben Reiter
  k('f_lieder', 'Weihnachtslieder, amtlich', '🎶',
    f('Welches Weihnachtslied ist das? „Ruhephase. Alle Personen inaktiv, ausgenommen ein Elternpaar.“', 'Stille Nacht|Stille Nacht heilige Nacht|Silent Night', 'Das Elternpaar mit Baby schläft auch nicht. Also doch ein Doku-Lied.'),
    f('Welches Weihnachtslied ist das? „Nadelgehölz wird ausdrücklich für seine Blätter gelobt.“', 'O Tannenbaum|Oh Tannenbaum|Tannenbaum', 'Nadeln sind botanisch wirklich Blätter. Im Teppich sind sie Körperverletzung.'),
    f('Welches Weihnachtslied ist das? „Sänger verschenkte im Vorjahr ein Organ. Der Empfänger gab es am nächsten Tag weiter.“', 'Last Christmas|Wham', 'Läuft seit 1984. Gefühlt ohne Unterbrechung.'),
    f('Welches Weihnachtslied ist das? „Minderjährige werden aufgefordert, vollzählig an einem Stall zu erscheinen.“', 'Ihr Kinderlein kommet|Kinderlein kommet', 'Einverständniserklärung der Eltern bitte bis Freitag abgeben.', { no: ['Morgen Kinder wirds was geben', 'Lasst uns froh und munter sein'] })),

  k('f_welt', 'Bescherung international', '🌍',
    f('Hörner, Fell und Kuhglocken: Wie heißt der finstere Begleiter vom Nikolaus in Bayern und Österreich?', 'Krampus|Kramperl|Grampus|der Krampus|Klaubauf', 'Pädagogisch umstritten, aber die Zimmer waren aufgeräumt.', { no: ['Knecht Ruprecht', 'Perchten'] }),
    f('In welchem Land bringt eine Hexe namens Befana die Geschenke?', 'Italien|Italy', 'Kommt erst am 6. Januar. Die Bahn hatte wohl Verspätung.', { no: ['Spanien'] }),
    f('In welchem Land ist ein Eimer frittiertes Hähnchen von KFC das typische Weihnachtsessen?', 'Japan', 'Wird Wochen vorher bestellt. Eine Werbekampagne aus den Siebzigern ist schuld.', { no: ['China', 'USA', 'Südkorea'] }),
    f('Im schwedischen Gävle steht jedes Jahr ein riesiges Tier aus Stroh und wird ständig illegal angezündet. Welches Tier?', 'Ziegenbock|Ziege|Bock|Julbock|Geißbock|Weihnachtsbock', 'Steht jedes Jahr wieder da. Der Optimismus der Schweden ist unbrennbar.', { no: ['Elch', 'Rentier', 'Pferd'] })),
];
