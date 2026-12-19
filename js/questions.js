// Alle Kategorien und Fragen. Reihenfolge der Fragen: 100, 200, 300, 500 Punkte.
//
//   q     Fragetext
//   a     akzeptierte Antworten, die erste wird bei der Auflösung angezeigt
//   no    Antworten, die trotz Ähnlichkeit falsch sind
//   num   Zahlenantwort (tol = erlaubte Abweichung), show = angezeigte Auflösung
//   all   Stichwortgruppen: aus jeder Gruppe muss ein Wort vorkommen
//   big   großer Text (Emojis, Buchstabensalat), img = Bild, full = Bild zur Auflösung
//   note  Spruch zur Auflösung

export const CATEGORIES = [
  {
    id: 'nah', name: 'Zu nah dran', icon: '🔍', items: [
      { q: 'Was ist das, nur viel zu nah?', img: 'assets/n1.webp', full: 'assets/n1x.webp', a: ['Legostein', 'Lego', 'Klemmbaustein', 'Baustein', 'Legosteine', 'Duplo', 'Lego Stein'], note: 'Nachts barfuß zuverlässig mit dem Fuß zu finden.' },
      { q: 'Was ist das, nur viel zu nah?', img: 'assets/n2.webp', full: 'assets/n2x.webp', a: ['Erdbeere', 'Erdbeeren', 'Strawberry'], no: ['Himbeere'], note: 'Botanisch gar keine Beere, sondern eine Sammelnussfrucht. Frechheit.' },
      { q: 'Was ist das, nur viel zu nah?', img: 'assets/n3.webp', full: 'assets/n3x.webp', a: ['Golfball', 'Golf Ball', 'Golfbälle'], no: ['Tennisball', 'Tischtennisball'], note: 'Die Dellen lassen ihn weiter fliegen. Meistens in den Teich.' },
      { q: 'Was ist das, nur viel zu nah?', img: 'assets/n4.webp', full: 'assets/n4x.webp', a: ['Bleistift', 'Stift', 'Bleistiftspitze', 'Buntstift', 'Pencil', 'Bleistift von vorne'], no: ['Kugelschreiber'], note: 'Von vorn erkennt ihn niemand. Im Mäppchen übrigens auch nie.' },
    ],
  },
  {
    id: 'flaggen', name: 'Flagge zeigen', icon: '🚩', items: [
      { q: 'Zu welchem Land gehört diese Flagge?', img: 'assets/flaggen/f1.svg', a: ['Schweiz', 'die Schweiz', 'Switzerland', 'Schwiiz'], no: ['Dänemark', 'Schweden'], note: 'Ein großes Plus für alle, die es wussten.' },
      { q: 'Zu welchem Land gehört diese Flagge?', img: 'assets/flaggen/f2.svg', a: ['Südkorea', 'Süd Korea', 'Republik Korea', 'South Korea', 'Korea'], no: ['Nordkorea', 'Nord Korea'], note: 'Heimat von Kimchi, K-Pop und sehr schnellem Internet.' },
      { q: 'Zu welchem Land gehört diese Flagge?', img: 'assets/flaggen/f3.svg', a: ['Kroatien', 'Croatia', 'Hrvatska'], note: 'Sieht aus, als hätte jemand ein Schachbrett zum Wappen befördert.' },
      { q: 'Zu welchem Land gehört diese Flagge?', img: 'assets/flaggen/f4.svg', a: ['Bhutan', 'Butan'], note: 'Ein Drache auf der Flagge. Alle anderen Länder: selbst schuld.' },
    ],
  },
  {
    id: 'emoji', name: 'Emoji-Kino', icon: '🍿', items: [
      { q: 'Welcher Film ist das?', big: '🚢🧊💔', a: ['Titanic'], note: 'Auf der Tür war Platz für zwei. Wir bleiben dabei.' },
      { q: 'Welcher Film ist das?', big: '🐀👨‍🍳🥖', a: ['Ratatouille', 'Ratatuille', 'Ratatui'], note: 'Das Gesundheitsamt hat Fragen.' },
      { q: 'Welcher Film ist das?', big: '🏠👦🎄😱', a: ['Kevin – Allein zu Haus', 'Kevin allein zu Hause', 'Kevin allein', 'Home Alone', 'Kevin'], no: ['Kevin allein in New York'], note: 'Eltern des Jahres: nominiert, aber nicht gewonnen.' },
      { q: 'Welcher Film ist das?', big: '🤐🐑🐑🐑', a: ['Das Schweigen der Lämmer', 'Schweigen der Lämmer', 'The Silence of the Lambs', 'Silence of the Lambs'], no: ['Shaun das Schaf'], note: 'Dazu ein schöner Chianti.' },
    ],
  },
  {
    id: 'kohle', name: 'Kohle, Knete, Kies', icon: '💸', items: [
      { q: 'Mit welcher Währung bezahlst du in Japan?', a: ['Yen', 'Jen', 'japanischer Yen', 'Japanische Yen'], no: ['Yuan', 'Won'], note: 'Mit 10.000 in der Tasche fühlt man sich dort kurz reich.' },
      { q: 'Welches Tier steht an der Börse für steigende Kurse?', a: ['Bulle', 'Stier', 'Bull', 'Ochse'], no: ['Bär'], note: 'Der Bär steht für fallende Kurse und schlechte Laune.' },
      { q: 'Welche Farbe hat der 50-Euro-Schein?', a: ['Orange', 'Orangebraun', 'Braunorange'], no: ['Rot', 'Grün'], note: 'Wer lange überlegen musste, hat wohl nur Fünfer im Geldbeutel.' },
      { q: 'Welcher Euro-Schein wird seit 2019 nicht mehr neu ausgegeben?', num: 500, show: 'Der 500-Euro-Schein', note: 'Er gilt weiter. Falls also noch einer in der Sofaritze liegt …' },
    ],
  },
  {
    id: 'tiere', name: 'Tierisch daneben', icon: '🦉', items: [
      { q: 'Welcher Vogel kann seinen Kopf um etwa 270 Grad drehen?', a: ['Eule', 'Uhu', 'Kauz', 'Käuzchen'], note: 'Beim Rückwärtseinparken unschlagbar.' },
      { q: 'Welches Säugetier kann als einziges aktiv fliegen?', a: ['Fledermaus', 'Fledertier', 'Flughund', 'Fledermäuse', 'Fledertiere'], no: ['Flughörnchen'], note: 'Flughörnchen segeln nur und tun dann so.' },
      { q: 'Wie viele Herzen hat ein Oktopus?', num: 3, show: '3 Herzen', note: 'Und trotzdem antwortet er nicht auf deine Nachricht.' },
      { q: 'Welches Tier macht würfelförmige Haufen?', a: ['Wombat', 'Wombats'], note: 'Stapelbar. Ikea ist neidisch.' },
    ],
  },
  {
    id: 'labor', name: 'Schlauer als ein Toaster', icon: '🧪', items: [
      { q: 'Bei wie viel Grad Celsius kocht Wasser auf Meereshöhe?', num: 100, show: '100 °C', note: 'Nudelwasser gefühlt erst nach drei Stunden.' },
      { q: 'Welches Metall ist bei Zimmertemperatur flüssig?', a: ['Quecksilber', 'Mercury'], no: ['Silber'], note: 'Hübsch anzusehen, schlecht zu trinken.' },
      { q: 'Aus welchem Gas besteht unsere Luft zum größten Teil?', a: ['Stickstoff', 'Nitrogen', 'N2'], no: ['Sauerstoff', 'Wasserstoff'], note: 'Rund 78 Prozent. Sauerstoff spielt nur die Nebenrolle.' },
      { q: 'Welches chemische Element hat das Symbol W?', a: ['Wolfram', 'Tungsten'], no: ['Wasserstoff'], note: 'Ja, es heißt wie der Mann aus dem dritten Stock.' },
    ],
  },
  {
    id: 'all', name: 'Alles im All', icon: '🪐', items: [
      { q: 'Wie heißt der größte Planet in unserem Sonnensystem?', a: ['Jupiter'], no: ['Saturn'], note: 'Mehr als 1.300 Erden würden hineinpassen.' },
      { q: 'Wer betrat als erster Mensch den Mond?', a: ['Neil Armstrong', 'Armstrong'], no: ['Buzz Aldrin', 'Louis Armstrong', 'Lance Armstrong'], note: 'Und niemand fragt, wie es Nummer zwei damit geht.' },
      { q: 'Welcher Planet ist der heißeste in unserem Sonnensystem?', a: ['Venus'], no: ['Merkur', 'Mars'], note: 'Rund 460 Grad. Merkur ist näher an der Sonne, hat aber keine Decke.' },
      { q: 'Wie viele Minuten braucht das Licht ungefähr von der Sonne bis zur Erde?', num: 8, tol: 1, show: 'Etwa 8 Minuten', note: 'Ginge die Sonne aus, hättest du noch Zeit für einen Tee.' },
    ],
  },
  {
    id: 'erdkunde', name: 'Erdkunde, 6. Stunde', icon: '🌍', items: [
      { q: 'Welcher Fluss fließt durch Köln?', a: ['Rhein', 'der Rhein'], no: ['Main', 'Rhone'], note: 'Am 11.11. fließt dort auch noch etwas anderes.' },
      { q: 'Wie heißt die Hauptstadt von Australien?', a: ['Canberra', 'Canbera', 'Kanberra'], no: ['Sydney', 'Melbourne'], note: 'Sydney und Melbourne stritten sich. Also bekam es keine von beiden.' },
      { q: 'Welches Land hat die meisten Einwohner der Welt?', a: ['Indien', 'India'], no: ['China', 'Indonesien'], note: 'Seit 2023 vor China. Dein Schulatlas weiß davon nichts.' },
      { q: 'In welchem Land liegt die Stadt Timbuktu?', a: ['Mali'], no: ['Bali'], note: 'Gibt es also wirklich, nicht nur bei Donald Duck.' },
    ],
  },
  {
    id: 'denken', name: 'Erst denken, dann tippen', icon: '🤯', items: [
      { q: 'Wie viele Monate im Jahr haben 28 Tage?', num: 12, a: ['Alle', 'Jeder', 'Alle Monate'], show: 'Alle 12', note: 'Die meisten haben halt noch ein paar mehr.' },
      { q: 'Ein Bauer hat 17 Schafe. Alle bis auf 9 laufen weg. Wie viele hat er noch?', num: 9, show: '9 Schafe', note: 'Wer 8 gerechnet hat: Die Schafe lachen.' },
      { q: 'Du überholst im Rennen den Zweiten. Auf welchem Platz bist du jetzt?', num: 2, a: ['Zweiter', 'Zweite', 'auf dem zweiten', 'Zweiter Platz'], show: 'Platz 2', note: 'Der Erste ist immer noch vor dir. Sorry.' },
      { q: 'Was wird nasser, je mehr es trocknet?', a: ['Ein Handtuch', 'Handtuch', 'Geschirrtuch', 'Tuch', 'Badetuch', 'Trockentuch', 'Lappen'], note: 'Der Klassiker vom Küchentisch deiner Oma.' },
    ],
  },
  {
    id: 'sprichwort', name: 'Sprichwort kaputt', icon: '🔨', items: [
      { q: 'Welches Sprichwort ist gemeint? „Das zeitig aufstehende Federvieh sichert sich das Ringeltier.“', all: [['vogel', 'voegel'], ['wurm', 'wuermer']], show: 'Der frühe Vogel fängt den Wurm', note: 'Der späte Vogel schläft aus. Auch schön.' },
      { q: 'Welches Sprichwort ist gemeint? „Verlässt der Stubentiger das Gebäude, starten die Nager eine Party.“', all: [['katze', 'katz', 'kater'], ['maus', 'maeuse', 'mause']], show: 'Ist die Katze aus dem Haus, tanzen die Mäuse auf dem Tisch', note: 'Betrifft auch Eltern übers Wochenende.' },
      { q: 'Welches Sprichwort ist gemeint? „Das Kernobst landet in unmittelbarer Nähe seines Erzeugers.“', all: [['apfel', 'aepfel'], ['stamm', 'baum']], show: 'Der Apfel fällt nicht weit vom Stamm', note: 'Schau kurz deine Eltern an. Eben.' },
      { q: 'Welches Sprichwort ist gemeint? „Bewohner transparenter Immobilien sollten auf Wurfgeschosse verzichten.“', all: [['glashaus', 'glas', 'glashaeuser', 'glashaeusern'], ['stein', 'steine', 'steinen', 'werfen']], show: 'Wer im Glashaus sitzt, soll nicht mit Steinen werfen', note: 'Und sich im Dunkeln umziehen.' },
    ],
  },
  {
    id: 'promis', name: 'Sehr berühmte Menschen', icon: '🕶️', items: [
      { q: 'Wer hat die Mona Lisa gemalt?', a: ['Leonardo da Vinci', 'da Vinci', 'Leonardo', 'Davinci'], no: ['Leonardo DiCaprio', 'Michelangelo'], note: 'Das Bild ist kleiner, als alle im Louvre hoffen.' },
      { q: 'Welcher Physiker streckt auf einem berühmten Foto die Zunge heraus?', a: ['Albert Einstein', 'Einstein'], note: 'Beweis: Man kann Genie und peinlicher Onkel zugleich sein.' },
      { q: 'Welcher Maler schnitt sich (zumindest teilweise) ein Ohr ab?', a: ['Vincent van Gogh', 'van Gogh', 'Gogh', 'van Gock', 'van Goch'], no: ['Picasso'], note: 'Zu Lebzeiten verkaufte er kaum ein Bild. Heute kosten sie Millionen.' },
      { q: 'Welcher Rockstar wurde als Farrokh Bulsara geboren?', a: ['Freddie Mercury', 'Mercury', 'Freddy Mercury', 'Freddie Mercurie'], note: 'Geboren auf Sansibar, berühmt überall.' },
    ],
  },
  {
    id: 'mampf', name: 'Mampf', icon: '🥑', items: [
      { q: 'Welche Frucht ist die Hauptzutat von Guacamole?', a: ['Avocado', 'Avokado', 'Avocados'], note: 'Reif ist sie genau elf Minuten lang.' },
      { q: 'Aus welcher Hülsenfrucht macht man klassischen Hummus?', a: ['Kichererbsen', 'Kichererbse', 'Chickpeas'], no: ['Erbsen', 'Erbse', 'Linsen', 'Bohnen'], note: 'Die einzige Erbse mit Humor.' },
      { q: 'Welches Gewürz gilt als das teuerste der Welt?', a: ['Safran', 'Saffran', 'Saffron'], note: 'Für ein Kilo braucht man weit über 100.000 Blüten.' },
      { q: 'In welchem Land wurde die Pizza Hawaii erfunden?', a: ['Kanada', 'Canada'], no: ['Hawaii', 'USA', 'Italien'], note: '1962, von einem Griechen, in Kanada, mit Hawaii im Namen. Alles klar.' },
    ],
  },
  {
    id: 'deutschland', name: 'Typisch deutsch', icon: '🥨', items: [
      { q: 'Wie viele Bundesländer hat Deutschland?', num: 16, show: '16', note: 'Und 16 Meinungen, wann Ferien sein sollten.' },
      { q: 'Wie heißt der höchste Berg Deutschlands?', a: ['Zugspitze', 'die Zugspitze'], note: '2.962 Meter, oben gibt es Pommes.' },
      { q: 'In welchem Jahr fiel die Berliner Mauer?', num: 1989, show: '1989', note: 'Ausgelöst durch einen sehr verwirrten Zettel bei einer Pressekonferenz.' },
      { q: 'Welches Bundesland hat die kleinste Fläche?', a: ['Bremen', 'Freie Hansestadt Bremen'], no: ['Saarland', 'Hamburg', 'Berlin'], note: 'Das Saarland ist trotzdem weiter die offizielle Maßeinheit.' },
    ],
  },
  {
    id: 'zeitreise', name: 'Zeitreise ohne Rückfahrt', icon: '⏳', items: [
      { q: 'Welches Volk baute die Pyramiden von Gizeh?', a: ['Die Ägypter', 'Ägypter', 'Alte Ägypter', 'Ägypten', 'Egypter'], no: ['Maya', 'Azteken', 'Aliens'], note: '„Aliens“ zählt leider nicht.' },
      { q: 'Wer landete 1492 in Amerika und glaubte, er sei in Indien?', a: ['Christoph Kolumbus', 'Kolumbus', 'Columbus', 'Christopher Columbus', 'Cristoforo Colombo'], no: ['Vespucci'], note: 'Ohne Google Maps passiert das schnell.' },
      { q: 'In welchem Jahr sank die Titanic?', num: 1912, show: '1912', note: 'Im April, auf der allerersten Fahrt.' },
      { q: 'Welcher römische Kaiser wollte angeblich sein Pferd zum Konsul machen?', a: ['Caligula', 'Kaligula', 'Calligula'], no: ['Nero', 'Cäsar', 'Augustus'], note: 'Das Pferd hieß Incitatus und hat sich nie beschwert.' },
    ],
  },
  {
    id: 'marken', name: 'Markenopfer', icon: '🛍️', items: [
      { q: 'Welche Sportmarke erkennt man an drei Streifen?', a: ['Adidas'], no: ['Puma', 'Nike'], note: 'Benannt nach Adi Dassler, dessen Bruder Puma gründete. Familienfeste: schwierig.' },
      { q: 'Welches Tier ist das Logo von Lacoste?', a: ['Krokodil', 'Crocodile', 'Kroko', 'Alligator'], note: 'Der Gründer war Tennisprofi mit dem Spitznamen „das Krokodil“.' },
      { q: 'Wofür steht das M in BMW?', a: ['Motoren', 'Motor', 'Motorenwerke'], no: ['München', 'Maschinen'], note: 'Bayerische Motoren Werke. Das B steht nicht für Blinker.' },
      { q: 'Der Gründer von IKEA hieß Ingvar. Wie lautete sein Nachname?', a: ['Kamprad', 'Ingvar Kamprad', 'Kamprat', 'Kamprad'], note: 'IK wie Ingvar Kamprad, EA wie Elmtaryd und Agunnaryd.' },
    ],
  },
  {
    id: 'koerper', name: 'Körperklaus', icon: '🦴', items: [
      { q: 'Wie heißt das größte Organ des Menschen?', a: ['Haut', 'die Haut'], no: ['Leber', 'Darm'], note: 'Bis zu zwei Quadratmeter. Passt genau.' },
      { q: 'Wie viele Zähne hat ein vollständiges Erwachsenengebiss mit Weisheitszähnen?', num: 32, show: '32', note: 'Minus die, die du beim Skaten verloren hast.' },
      { q: 'In welchem Körperteil sitzt der kleinste Knochen des Menschen?', a: ['Im Ohr', 'Ohr', 'Mittelohr', 'Innenohr'], note: 'Der Steigbügel, rund drei Millimeter groß.' },
      { q: 'Welches Organ produziert Insulin?', a: ['Bauchspeicheldrüse', 'Pankreas', 'Pancreas'], no: ['Leber', 'Schilddrüse', 'Niere'], note: 'Macht jeden Tag Überstunden, besonders im Dezember.' },
    ],
  },
  {
    id: 'zocken', name: 'Nur noch eine Runde', icon: '🎮', items: [
      { q: 'Welche Farbe hat die Mütze von Super Mario?', a: ['Rot', 'Red'], no: ['Grün', 'Blau'], note: 'Die grüne trägt der Bruder, der immer den zweiten Controller bekommt.' },
      { q: 'Wie heißt das grüne Monster in Minecraft, das sich anschleicht und explodiert?', a: ['Creeper', 'Kreeper', 'Kriper', 'Kreper'], no: ['Zombie', 'Enderman'], note: 'Tsssss … oh nein.' },
      { q: 'Aus wie vielen Quadraten besteht jeder Tetris-Stein?', num: 4, show: '4', note: 'Und der lange kommt nie, wenn man ihn braucht.' },
      { q: 'Wie heißt der Held, den man in „The Legend of Zelda“ spielt?', a: ['Link'], no: ['Zelda', 'Ganon'], note: 'Zelda ist die Prinzessin. Dieser Fehler beendet Freundschaften.' },
    ],
  },
  {
    id: 'mukke', name: 'Mukke an', icon: '🎧', items: [
      { q: 'Wie viele Saiten hat eine normale Gitarre?', num: 6, show: '6', note: 'Nach „Wonderwall“ oft nur noch fünf.' },
      { q: 'Welche Band sang „Bohemian Rhapsody“?', a: ['Queen'], no: ['Beatles', 'ABBA'], note: 'Du hast es gerade im Kopf mitgesungen. Galileo!' },
      { q: 'Welcher Popstar heißt eigentlich Stefani Germanotta?', a: ['Lady Gaga', 'Gaga', 'Ladygaga'], no: ['Madonna', 'Katy Perry'], note: 'Trug mal ein Kleid aus Fleisch. Grillabend wurde es keiner.' },
      { q: 'Wie viele Tasten hat ein normales Klavier?', num: 88, show: '88', note: '52 weiße und 36 schwarze. Gespielt wird meistens „Für Elise“.' },
    ],
  },
  {
    id: 'maerchen', name: 'Märchen, aber ehrlich', icon: '🐺', items: [
      { q: 'Welches Märchen? „Kind verwechselt Raubtier mit Verwandter. Krankenbesuch eskaliert.“', a: ['Rotkäppchen', 'Rotkäppchen und der böse Wolf'], note: 'Die Ohren hätten ein Hinweis sein können.' },
      { q: 'Welches Märchen? „Geschwister beschädigen Immobilie durch Verzehr. Eigentümerin überlebt nicht.“', all: [['haensel', 'hensel', 'hansel'], ['gretel', 'gretl', 'grethel']], show: 'Hänsel und Gretel', note: 'Bewertung des Hauses: 5 Sterne, sehr knusprig.' },
      { q: 'Welches Märchen? „Frau ohne Treppenhaus nutzt Frisur als Aufzug.“', a: ['Rapunzel', 'Rapunsel'], note: 'Spliss war vermutlich ihr kleinstes Problem.' },
      { q: 'Welches Märchen? „Kleiner Mann rastet aus, weil jemand seinen Namen kennt.“', a: ['Rumpelstilzchen', 'Rumpelstielzchen', 'Rumpelstilzkin'], note: 'Das erste Datenleck der Geschichte.' },
    ],
  },
  {
    id: 'sport', name: 'Sport ist Mord', icon: '⚽', items: [
      { q: 'Wie viele Spieler pro Team stehen beim Fußball zu Beginn auf dem Platz?', num: 11, show: '11', note: 'Dazu 80 Millionen Trainer auf dem Sofa.' },
      { q: 'Bei welcher Sportart zählt man 15, 30, 40?', a: ['Tennis'], no: ['Tischtennis', 'Badminton'], note: 'Warum nicht 45? Gute Frage. Nächste Frage.' },
      { q: 'Wie viele Kilometer lang ist ein Marathon (ohne Nachkommastellen)?', num: 42, tol: 0.2, show: '42 (genau 42,195 km)', note: 'Die letzten 195 Meter hat sich jemand Gemeines ausgedacht.' },
      { q: 'Alle wie viele Jahre finden Olympische Sommerspiele statt?', num: 4, show: 'Alle 4 Jahre', note: 'Dazwischen vergessen wir, dass es Bogenschießen gibt.' },
    ],
  },
  {
    id: 'salat', name: 'Buchstabensalat', icon: '🥗', items: [
      { q: 'Bring die Buchstaben in Ordnung. Tipp: Gibt es beim Bäcker.', big: 'TROB', a: ['Brot'], note: 'Ein Grundrecht in Deutschland.' },
      { q: 'Bring die Buchstaben in Ordnung. Tipp: Ist krumm.', big: 'NABENA', a: ['Banane'], note: 'Für alle Maßstabsfragen im Internet unverzichtbar.' },
      { q: 'Bring die Buchstaben in Ordnung. Tipp: Hier wartest du lange.', big: 'HANFHOB', a: ['Bahnhof'], note: 'Heute circa 35 Minuten später.' },
      { q: 'Bring die Buchstaben in Ordnung. Tipp: War früher mal dick und ist viel gekrochen.', big: 'LERNT MICH GEST', a: ['Schmetterling'], note: 'Das schönste Wort, um es wütend zu brüllen.' },
    ],
  },
  {
    id: 'amt', name: 'Amtsdeutsch', icon: '📎', items: [
      { q: 'Was ist ein „Postwertzeichen“?', a: ['Briefmarke', 'Marke', 'Briefmarken'], note: 'Früher wurde daran geleckt. Freiwillig.' },
      { q: 'Was ist eine „Lichtzeichenanlage“?', a: ['Ampel', 'Ampelanlage', 'Verkehrsampel', 'Ampeln'], note: 'Nachts um drei, kein Auto weit und breit, und trotzdem stehst du da.' },
      { q: 'Was ist ein „Fahrtrichtungsanzeiger“?', a: ['Blinker', 'Autoblinker'], no: ['Kompass', 'Navi'], note: 'Bei manchen Autos offenbar Sonderausstattung.' },
      { q: 'Was ist „raumübergreifendes Großgrün“?', a: ['Ein Baum', 'Baum', 'Bäume'], no: ['Wald', 'Hecke', 'Busch'], note: 'Irgendwer wurde für diesen Begriff bezahlt.' },
    ],
  },
  {
    id: 'babys', name: 'Baby-Alarm', icon: '🍼', items: [
      { q: 'Wie heißt das Junge vom Pferd?', a: ['Fohlen', 'Füllen'], no: ['Pony'], note: 'Steht nach einer Stunde. Wir brauchten ein Jahr.' },
      { q: 'Wie heißt das Junge vom Schaf?', a: ['Lamm', 'Lämmchen', 'Lämmlein'], note: 'Antwortet auf alles mit „Mäh“. Wie du vor dem ersten Kaffee.' },
      { q: 'Wie heißt das Junge vom Reh?', a: ['Kitz', 'Rehkitz', 'Bambi', 'Kids'], note: '„Bambi“ lassen wir gelten, wir sind ja keine Unmenschen.' },
      { q: 'Wie heißt das Junge vom Wildschwein?', a: ['Frischling', 'Frischlinge'], no: ['Ferkel'], note: 'Hat Streifen und eine sehr schlecht gelaunte Mutter.' },
    ],
  },
  {
    id: 'mathe', name: 'Mathe ohne Handy', icon: '🧮', items: [
      { q: 'Was ist 7 mal 8?', num: 56, show: '56', note: 'Die eine Aufgabe, bei der alle kurz ins Schwitzen kommen.' },
      { q: 'Wie viele Ecken hat ein Stoppschild?', num: 8, show: '8', note: 'Hoffentlich hat hier niemand einen Führerschein und lag falsch.' },
      { q: 'Wie viel sind 15 Prozent von 200?', num: 30, show: '30', note: '10 Prozent plus die Hälfte davon. Gern geschehen.' },
      { q: 'Wie viele Sekunden hat eine Stunde?', num: 3600, show: '3.600', note: 'In der letzten Schulstunde ungefähr doppelt so viele.' },
    ],
  },
  {
    id: 'glotze', name: 'Vor der Glotze', icon: '📺', items: [
      { q: 'In welcher Stadt leben die Simpsons?', a: ['Springfield'], note: 'In welchem Bundesstaat? Wird seit 1989 nicht verraten.' },
      { q: 'In was für einer Frucht wohnt SpongeBob?', a: ['Ananas', 'Pineapple'], note: 'Ganz tief im Meer. Miete: unbekannt.' },
      { q: 'In welcher Serie wird ein Chemielehrer zum Drogenkoch?', a: ['Breaking Bad', 'Braking Bad'], no: ['Better Call Saul'], note: 'Elternsprechtag bei Herrn White: lieber absagen.' },
      { q: 'Wie heißt die Eule von Harry Potter?', a: ['Hedwig'], no: ['Errol', 'Pigwidgeon'], note: 'Wir reden nicht über Teil 7.' },
    ],
  },
];
