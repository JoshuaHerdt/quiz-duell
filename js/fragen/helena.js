// Helena´s Vorschläge: Alles hier ist nach Punkten gestaffelt (stufen: true).
// Die Fragen stehen in Vierergruppen: 100, 200, 300, 500, dann wieder 100 … Pro Spiel wird je Feld eine ausgelost.
//
//   fang    wie lange etwas fällt (dur, in ms)
//   netz    Flächennetz und vier Würfel, figur = Bauklötze und vier Ansichten. Die erste Möglichkeit stimmt,
//           gemischt wird im Spiel. Zahlenkürzel sind in js/raum.js erklärt.
//   tee     vier Hinweise auf ein Teekesselchen, abwechselnd für beide Bedeutungen
//   raetsel Satz mit verstecktem Wort: def = Teil, der das Wort beschreibt, tipps = Hilfe nach 15 und 30 Sekunden,
//           weg = wie es gedacht war, *so* markiert

const alle = (id, name, icon, kind, auch, ...items) => ({ id, name, icon, thema: 'helena', auch, all: true, stufen: true, items: items.map((q) => ({ kind, p: {}, ...q })) });

const fang = (q, e, dur, show, note) => ({ q, t: [0, 0, 0, 0, 0], p: { e, dur }, show, note });
const netz = (bilder, reihen, note, opts) => ({ q: 'Welcher Würfel entsteht, wenn du das Netz faltest?', t: 0, p: { netz: reihen, bilder, opts }, show: 'Würfel', note });
const FRAGE = { oben: 'Wie sieht das Bauwerk von oben aus?', rechts: 'Wie sieht das Bauwerk von rechts aus?', hinten: 'Wie sieht das Bauwerk von hinten aus?' };
const figur = (blick, bau, note, opts) => ({ q: FRAGE[blick] || 'Welche Figur ist genau dieselbe, nur gedreht?', t: 0, p: { blick, bau, opts }, show: 'Bild', note });
const pin = (land, map, t, show, note) => ({ q: `Triff die Hauptstadt von ${land}!`, kind: 'karte', t, p: { map }, show, note });
const tee = (a, note, ...tipps) => ({ q: 'Welches Teekesselchen ist das?', t: a.split('|'), p: { tipps }, show: a.split('|')[0], note });
const satz = (q, a, def, tipp, weg, note, x = {}) => ({ q, a: a.split('|'), def, weg, note, raetsel: { tipps: [tipp, `Erster Buchstabe: ${a[0]}`], laenge: a.split('|')[0].length }, ...x });

export default [
  alle('fang', 'Fallobst', '🧺', 'fang', 'alle',
    fang('Opa schüttelt den Apfelbaum. Fang alles auf!', '🍎', 1500, 'Apfelernte', 'Newton hat seinen Apfel übrigens nicht gefangen. Wurde trotzdem berühmt.'),
    fang('Rühreier waren heute nicht geplant. Fang die Eier!', '🥚', 1100, 'Eierlauf', 'Der Rest wird Omelett.'),
    fang('Das Handy ist noch nicht abbezahlt. Fang es!', '📱', 820, 'Handyrettung', 'Es fällt immer aufs Display. Immer.'),
    fang('Omas Vasen! Ganz ruhig. Nein, doch nicht ruhig!', '🏺', 600, 'Omas Vasen', 'Sag ihr, es war die Katze. Auch wenn ihr keine habt.')),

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

  alle('figur', 'Von hinten auch schön', '🧱', 'figur', 'alle',
    figur('oben', '0003 1003 2003 2103 2112 2201', 'So sieht dich übrigens jede Taube.',
      ['..1/..2/333', '333/..2/..1', '..1/..3/233', '1../2../333']),
    figur('rechts', '2002 0103 0113 1101 2102 2113 2201', 'Von rechts. Also deine Schokoladenseite, falls du sie suchst.',
      ['.3./221', '3.3/113', '.3./212', '.3./122']),
    figur('hinten', '0003 0014 0021 1004 2004 0101 0204 1202', 'Von hinten ist alles spiegelverkehrt. Wie beim Rasieren.',
      ['..1/..4/424', '1../4../424', '..4/..4/421', '4../4../124']),
    figur(null, '0005 0015 1005 1015 1025 1105', 'Die anderen drei sind Spiegelbilder. Die passen nie, egal wie du drehst.',
      ['0005 0015 0025 0125 1015 1025', '0015 0105 0115 0205 0215 1215', '0005 1005 1015 1025 1105 1115', '0125 1015 1025 1105 1115 1125']),
    figur('oben', '1001 1103 0201 0212 1203 2203', 'Google Maps, nur mit weniger Stau.',
      ['233/.3./.1.', '.1./.3./233', '233/.1./.3.', '332/.3./.1.']),
    figur('rechts', '0001 1003 1013 2001 1103 2102 1202', 'Einmal den Kopf schief gelegt, und schon geht es.',
      ['3../122', '..3/221', '.3./221', '..2/231']),
    figur('hinten', '0001 0013 1002 1011 2001 1103 2103 2202', 'Vorne links ist hinten rechts. Sag das mal beim Einparken.',
      ['.13/231', '31./132', '21./133', '.12/331']),
    figur(null, '0015 0025 0125 1015 1105 1115', 'Wie rechter und linker Handschuh: fast gleich, passt trotzdem nicht.',
      ['0005 0015 1015 1105 1115 2105', '0005 0015 0115 1105 1115 1205', '0005 0015 1005 1105 1115 2115', '0005 0115 0125 1005 1015 1115']),
    figur('oben', '2003 2101 0203 0213 1203 2201', 'Drohnenflug ohne Drohne. Spart 400 Euro.',
      ['331/..1/..3', '133/..1/..3', '..3/..1/331', '133/1../3..']),
    figur('rechts', '2003 0102 1102 2101 0202 2201 2212', 'Architektur: sehr gut. Statik: reden wir nicht drüber.',
      ['..2/311', '2../113', '2../122', '..1/312']),
    figur('hinten', '0002 0012 0022 1002 1013 1104 1201 2202', 'Hinten ist da, wo sonst nie jemand putzt.',
      ['..2/.32/212', '2../23./212', '..1/.32/222', '1../23./222']),
    figur(null, '0005 1005 2005 2105 2115 2125 2225', 'Mit genau solchen Figuren testen Forscher seit 1971, wie Köpfe drehen.',
      ['0025 1025 2015 2025 2115 2205 2215', '0005 0105 0205 1205 1215 1225 2225', '0005 0015 0025 1005 1105 1205 2205', '0005 1005 2005 2015 2115 2215 2225'])),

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
    pin('der Türkei', 'europa', [39.93, 32.86], 'Ankara', 'Istanbul liegt 350 km daneben. Dein Pin vielleicht auch.'),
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

  {
    id: 'raetsel', name: 'Satz mit Geheimfach', icon: '🗝️', thema: 'helena', auch: 'wort', stufen: true, zeit: 45000,
    items: [
      satz('In „Oma usw.“ hat sich ein kleiner Nager versteckt.', 'Maus|die Maus', 'ein kleiner Nager', 'Das Wort steht schon fertig da. Lies die Buchstaben am Stück.', 'O*MAUS*W', 'Oma weiß nichts davon. Bitte so lassen.'),
      satz('Kaputte Lampe steht am Strand und trägt Kokosnüsse.', 'Palme|Kokospalme', 'steht am Strand und trägt Kokosnüsse', 'Ein Wort ist kaputt. Setz seine Buchstaben neu zusammen.', 'LAMPE → *PALME*', 'Leuchtet nicht, macht aber auch gute Stimmung.', { no: ['Lampe', 'Ampel'] }),
      satz('Ein Kreis ohne Anfang liegt neben dem Curry.', 'Reis', 'liegt neben dem Curry', 'Nimm ein Wort aus dem Satz und streich den ersten Buchstaben.', 'K*REIS*', 'Ja, Kreise haben keinen Anfang. Dieser hier jetzt wirklich nicht mehr.', { no: ['Kreis'] }),
      satz('Ernst ist völlig durch den Wind und leuchtet nachts.', 'Stern|ein Stern', 'leuchtet nachts', 'Ernst ist durcheinander. Seine Buchstaben auch.', 'ERNST → *STERN*', 'Ernst geht es wieder gut. Danke der Nachfrage.', { no: ['Ernst'] }),
      satz('Im Dachstuhl wohnt ein Tier mit Streifen im Gesicht.', 'Dachs|der Dachs', 'ein Tier mit Streifen im Gesicht', 'Das Tier sitzt wirklich drin. Lies den Dachstuhl von vorne.', '*DACHS*TUHL', 'Der Marder von nebenan ist neidisch.'),
      satz('Dreh den Sarg um, und die Kuh frisst ihn.', 'Gras|das Gras', 'die Kuh frisst ihn', 'Umdrehen heißt hier: von hinten lesen.', 'SARG → *GRAS*', 'Passt auch sonst. Es wächst ja meistens drüber.', { no: ['Sarg'] }),
      satz('Nebel im Rückspiegel: Katzen haben angeblich sieben davon.', 'Leben|sieben Leben', 'Katzen haben angeblich sieben davon', 'Im Spiegel steht alles rückwärts.', 'NEBEL → *LEBEN*', 'In England sind es neun. Englische Katzen haben besser verhandelt.', { no: ['Nebel'] }),
      satz('Pipi müffelt: Das steckt seit der Steinzeit in uns allen.', 'Urinstinkt|Ur-Instinkt', 'Das steckt seit der Steinzeit in uns allen', 'Sag „Pipi müffelt“ etwas feiner und schreib es zusammen.', '*URIN* + *STINKT*', 'Das liest du jetzt nie wieder normal. Gern geschehen.'),
      satz('Großes Gewässer trifft König der Tiere und klatscht im Zoo für Fisch.', 'Seelöwe|Seelöwen|der Seelöwe', 'klatscht im Zoo für Fisch', 'Zwei Wörter hintereinander: erst das Wasser, dann das Tier.', '*SEE* + *LÖWE*', 'Klatscht für Fisch. Manche Leute machen das für weniger.', { no: ['Seehund', 'Robbe'] }),
      satz('Er knickt saures Obst und flattert im Frühling durch den Garten.', 'Zitronenfalter|Zitronen-Falter', 'flattert im Frühling durch den Garten', 'Wer knickt, der faltet. Und welches Obst ist sauer?', '*ZITRONEN* + *FALTER*', 'Wer glaubt, dass er Zitronen faltet, glaubt auch, dass Abteilungsleiter Abteilungen leiten.', { no: ['Schmetterling'] }),
      satz('„Verschwinde!“, und schon laufen die Fußgänger darauf.', 'Gehweg|der Gehweg', 'laufen die Fußgänger darauf', 'Sag „Verschwinde!“ mit zwei kurzen Wörtern.', '*GEH* + *WEG*', 'Und E-Roller. Vor allem E-Roller.', { no: ['Bürgersteig', 'Gehsteig'] }),
      satz('Nie hat jemand die Zimmerwinkel geputzt, und jetzt steht alles voll Wasser.', 'Staubecken|das Staubecken|Stau-Becken', 'steht alles voll Wasser', 'Was liegt in ungeputzten Zimmerwinkeln? Und wie heißen die Winkel noch?', '*STAUB* + *ECKEN* = STAU + BECKEN', 'Einmal falsch betont, und schon hast du einen Stausee im Wohnzimmer.', { no: ['Stausee'] }),
    ],
  },
];
