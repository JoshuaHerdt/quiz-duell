// Helena´s Vorschläge. Gestaffelte Kategorien (stufen: true) zählen 100, 200, 300, 500 und werden schwerer.
// Ihre Fragen stehen in Vierergruppen: 100, 200, 300, 500, dann wieder 100 … Pro Spiel wird je Feld eine ausgelost.
//
//   reaktion  3, 2, 1, Grün: drei Durchgänge, alle gleichzeitig (zählt immer 300 und auf Board 2 600)
//   netz      Flächennetz und vier Würfel. Der erste stimmt, gemischt wird im Spiel. Kürzel: siehe js/raum.js
//   tee       vier Hinweise auf ein Teekesselchen, abwechselnd für beide Bedeutungen

const alle = (id, name, icon, kind, auch, ...items) => ({ id, name, icon, thema: 'helena', auch, all: true, stufen: true, items: items.map((q) => ({ kind, p: {}, ...q })) });

const duell = (note) => ({ q: 'Wer tippt bei Grün am schnellsten?', t: [100, 100, 100], show: 'Schnellster Finger', note });
const netz = (bilder, reihen, note, opts) => ({ q: 'Welcher Würfel entsteht, wenn du das Netz faltest?', t: 0, p: { netz: reihen, bilder, opts }, show: 'Würfel', note });
const pin = (land, map, t, show, note) => ({ q: `Triff die Hauptstadt ${land === 'Türkei' ? 'der' : 'von'} ${land}!`, kind: 'karte', t, p: { map }, show, note });
const tee = (a, note, ...tipps) => ({ q: 'Welches Teekesselchen ist das?', t: a.split('|'), p: { tipps }, show: a.split('|')[0], note });

export default [
  { ...alle('reaktion', 'Schnellster Finger', '⚡', 'reaktion', 'alle',
    duell('Sprinter, die schneller als 100 ms starten, werden zurückgepfiffen. Hier auch.'),
    duell('Die Katze wäre schneller gewesen. Sie hatte nur keine Lust.'),
    duell('Im Auto mit 50 km/h bist du nach einer Viertelsekunde schon dreieinhalb Meter weiter.'),
    duell('Ausrede des Tages: „Mein Handy hat gelaggt.“')), stufen: false },

  alle('netz', 'Knick in der Optik', '🎲', 'netz', 'alle',
    netz('mampf', ['.0..', '1234', '.5..'], 'Glückwunsch, du darfst jetzt offiziell Umzugskartons falten.',
      [{ r: 10 }, { r: 4, tausch: [1, 0, 2, 3, 4, 5] }, { r: 1, tausch: [4, 1, 2, 3, 0, 5] }, { r: 14, tausch: [0, 1, 5, 3, 4, 2] }]),
    netz('party', ['0...', '1234', '..5.'], 'Ikea hat angerufen. Die hätten da einen Job.',
      [{ r: 20 }, { r: 1, tausch: [0, 5, 2, 3, 4, 1] }, { r: 5, tausch: [0, 5, 2, 3, 4, 1] }, { r: 4, tausch: [0, 1, 4, 3, 2, 5] }]),
    netz('kram', ['012..', '..345'], 'Sieht aus wie Tetris nach drei Kaffee. Wird trotzdem ein Würfel.',
      [{ r: 8 }, { r: 13, tausch: [0, 2, 1, 3, 4, 5] }, { r: 23, tausch: [0, 4, 2, 3, 1, 5] }, { r: 22, tausch: [0, 4, 2, 3, 1, 5] }]),
    netz('zoo', ['01...', '.23..', '..45.'], 'Treppennetz. Sieht falsch aus, geht aber auf.',
      [{ r: 12 }, { r: 17, tausch: [3, 1, 2, 0, 4, 5] }, { r: 5, tausch: [0, 4, 2, 3, 1, 5] }, { r: 13, tausch: [0, 4, 2, 3, 1, 5] }]),
    netz('party', ['0...', '1234', '5...'], 'Im Kopf gefaltet. Ganz ohne Bastelkleber an den Fingern.',
      [{ r: 8 }, { r: 13, tausch: [0, 2, 1, 3, 4, 5] }, { r: 2, tausch: [0, 1, 5, 3, 4, 2] }, { r: 14, tausch: [0, 1, 3, 2, 4, 5] }]),
    netz('kram', ['...0', '1234', '.5..'], 'Wer hier gedreht hat, hat auch den Kopf gedreht. Wir haben es gesehen.',
      [{ r: 12 }, { r: 21, tausch: [0, 1, 5, 3, 4, 2] }, { r: 7, tausch: [0, 5, 2, 3, 4, 1] }, { r: 22, tausch: [0, 1, 4, 3, 2, 5] }]),
    netz('zoo', ['01..', '.234', '.5..'], 'Ein Würfel hat nur 11 mögliche Netze. Das hier ist eins davon.',
      [{ r: 1 }, { r: 11, tausch: [2, 1, 0, 3, 4, 5] }, { r: 5, tausch: [0, 5, 2, 3, 4, 1] }, { r: 14, tausch: [3, 1, 2, 0, 4, 5] }]),
    netz('mampf', ['..01', '234.', '5...'], 'Gespiegelt sieht fast richtig aus. Genau das ist das Gemeine.',
      [{ r: 14 }, { r: 14, tausch: [0, 1, 4, 3, 2, 5] }, { r: 18, tausch: [0, 1, 4, 3, 2, 5] }, { r: 6, tausch: [0, 1, 4, 3, 2, 5] }]),
    netz('kram', ['..0.', '1234', '.5..'], 'Der Würfel ist gefallen. Auf die richtige Seite.',
      [{ r: 17 }, { r: 18, tausch: [0, 1, 3, 2, 4, 5] }, { r: 19, tausch: [0, 5, 2, 3, 4, 1] }, { r: 5, tausch: [0, 1, 2, 4, 3, 5] }]),
    netz('zoo', ['0...', '1234', '...5'], 'Geschenke einpacken kannst du trotzdem nicht.',
      [{ r: 2 }, { r: 8, tausch: [0, 1, 3, 2, 4, 5] }, { r: 18, tausch: [1, 0, 2, 3, 4, 5] }, { r: 1, tausch: [0, 3, 2, 1, 4, 5] }]),
    netz('mampf', ['01..', '.234', '..5.'], 'Dein Gehirn hat gerade Origami gemacht. Gib ihm einen Keks.',
      [{ r: 16 }, { r: 15, tausch: [0, 2, 1, 3, 4, 5] }, { r: 15, tausch: [0, 5, 2, 3, 4, 1] }, { r: 21, tausch: [0, 1, 4, 3, 2, 5] }]),
    netz('party', ['01..', '.234', '...5'], 'Wer das ohne Papier geschafft hat, darf ab jetzt angeben.',
      [{ r: 0 }, { r: 9, tausch: [3, 1, 2, 0, 4, 5] }, { r: 2, tausch: [0, 1, 4, 3, 2, 5] }, { r: 3, tausch: [0, 1, 4, 3, 2, 5] }])),

  alle('darts', 'Hauptstadt-Darts', '🎯', 'karte', 'welt',
    pin('Frankreich', 'europa', [48.86, 2.35], 'Paris', 'Man erkennt sie am Turm und am Preis für den Kaffee.'),
    pin('Polen', 'europa', [52.23, 21.01], 'Warschau', 'Krakau war es auch mal. Krakau erwähnt das gern.'),
    pin('Kanada', 'welt', [45.42, -75.7], 'Ottawa', 'Nicht Toronto. Sorry. Sagt man dort so.'),
    pin('Australien', 'welt', [-35.28, 149.13], 'Canberra', 'Sydney ist raus und spricht nicht darüber.'),
    pin('Italien', 'europa', [41.9, 12.5], 'Rom', 'Alle Wege führen hin. Deiner offenbar nicht unbedingt.'),
    pin('Norwegen', 'europa', [59.91, 10.75], 'Oslo', 'Ein Bier kostet dort ungefähr so viel wie dein Fahrrad.'),
    pin('Brasilien', 'welt', [-15.79, -47.88], 'Brasília', 'Nicht Rio. Von oben sieht die Stadt aus wie ein Flugzeug.'),
    pin('Kasachstan', 'welt', [51.17, 71.45], 'Astana', 'Die Stadt wurde so oft umbenannt, dass die Ortsschilder Klett haben.'),
    pin('Spanien', 'europa', [40.42, -3.7], 'Madrid', 'Liegt ziemlich genau in der Mitte. Danke, Madrid.'),
    pin('Griechenland', 'europa', [37.98, 23.73], 'Athen', 'Seit über 2.400 Jahren Baustelle. Die Akropolis wird bestimmt bald fertig.'),
    pin('Türkei', 'europa', [39.93, 32.86], 'Ankara', 'Istanbul liegt 350 km daneben. Dein Pin vielleicht auch.'),
    pin('Neuseeland', 'welt', [-41.29, 174.78], 'Wellington', 'Fehlt auf erstaunlich vielen Weltkarten. Auf dieser nicht.')),

  alle('teerennen', 'Teekesselchen-Rennen', '☕', 'tee', 'wort',
    tee('Hahn|Wasserhahn|Gockel', 'Der eine weckt dich um fünf, der andere tropft bis vier.', 'Ich ärgere dich nachts, immer schön im Takt.', 'Ich bin Frühaufsteher und erzähle es jedem.', 'Dreh mich auf und du bekommst Wasser.', 'Meine Frauen legen Eier.'),
    tee('Strauß|Strauss|Blumenstrauß|Vogelstrauß|Vogel Strauß', 'Den Kopf in den Sand steckt er übrigens nie. Das machen nur wir.', 'Ich bin 70 km/h schnell und habe keinen Führerschein.', 'Mich gibt es an der Tankstelle, kurz vor knapp.', 'Ich bin ein Vogel und bleibe am Boden.', 'Am Valentinstag bestehe ich aus Rosen.'),
    tee('Schimmel', 'Der Prinz auf dem Schimmel klingt gleich viel weniger romantisch.', 'Ich lebe von dem, was du vergessen hast.', 'Als Kind war ich noch ganz dunkel.', 'Ich mag altes Brot und feuchte Badezimmer.', 'Auf mir kommt der Prinz angeritten.'),
    tee('Stollen|Christstollen|Weihnachtsstollen', 'Im Bergwerk gibt es auch noch welche. Ohne Rosinen.', 'Ich hinterlasse Löcher im Rasen.', 'Ich sehe aus, als wäre ich in den Schnee gefallen.', 'Elf Freunde haben mich unter den Schuhen.', 'Ich komme zu Weihnachten und habe Rosinen.'),
    tee('Kater', 'Beide liegen am Sonntag bis mittags auf dem Sofa.', 'Ich komme nur, wenn es gestern lustig war.', 'Ich habe angeblich sieben Leben und null Schuldgefühle.', 'Gegen mich helfen Wasser, Schlaf und ein Rollmops.', 'Ich schnurre und fange Mäuse.'),
    tee('Ball', 'Wer beides verwechselt, steht im Abendkleid im Tor.', 'Man tritt mich, und alle jubeln.', 'Für mich leiht man sich einen Smoking.', 'Ich bin rund und muss ins Eckige.', 'Auf mir wird im langen Kleid Walzer getanzt.'),
    tee('Mutter|Schraubenmutter', 'Ohne beide fällt alles auseinander.', 'Ich habe sechs Ecken und bin meistens aus Stahl.', '„Nimm eine Jacke mit!“ ist von mir.', 'Ich sitze fest auf einer Schraube.', 'Im Mai bekomme ich Blumen und ein selbst gemaltes Bild.'),
    tee('Tau', 'Das eine macht nasse Socken, das andere Schwielen.', 'Jeden Morgen bin ich da, mittags bin ich weg.', 'Zwei Mannschaften ziehen an mir, aber nicht in dieselbe Richtung.', 'Ich mache die Wiese nass, ganz ohne Regen.', 'Ich bin ein richtig dickes Seil.'),
    tee('Maus|Computermaus', 'Beide verschwinden gern spurlos hinter dem Schreibtisch.', 'Ich wohne bei dir und zahle keine Miete.', 'Ich habe ein Rad auf dem Rücken und komme trotzdem nicht weit.', 'Die Katze findet mich unwiderstehlich.', 'Ohne mich klickst du gar nichts.'),
    tee('Flügel', 'Vom Huhn mit Barbecue-Soße, vom Klavierbauer lieber ohne.', 'Ich habe drei Beine und wiege eine halbe Tonne.', 'Das Huhn hat mich auch, kommt damit aber nicht weit.', 'Ich bin das Klavier für Leute mit großem Wohnzimmer.', 'Jeder Vogel hat zwei von mir.'),
    tee('Gericht', 'Bei beiden gilt: Wer zu lange wartet, bekommt es kalt serviert.', 'Ich werde kalt, weil du mich erst fotografieren musst.', 'Bei mir stehen alle auf, wenn eine Person reinkommt.', 'Auf der Speisekarte bin ich die Nummer 42.', 'Bei mir fallen die Urteile.'),
    tee('Zylinder', 'Und in Mathe gibt es ihn auch noch. Zum Glück nicht heute.', 'Feine Herren gingen früher nicht ohne mich aus dem Haus.', 'In einem Auto stecken meistens drei oder vier von mir.', 'Aus mir kommt das Kaninchen.', 'In mir saust ein Kolben auf und ab.')),
];
